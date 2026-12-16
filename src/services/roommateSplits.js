import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { settleParticipant } from "../utils/splitShares";

export class AlreadySplitError extends Error {}

export class PersonRemovedError extends Error {
  constructor(removed) {
    super("Someone in this split no longer exists.");
    this.names = removed.map((participant) => participant.roommateName);
  }
}

// Both functions read from the server before starting a transaction. Without a
// connection that fails at once, while a transaction retries for ten seconds.

const splitsPath = (uid) => `users/${uid}/roommateSplits`;

/**
 * Saves a split, and throws AlreadySplitError if the expense already has one,
 * unless `repeat` is set.
 *
 * The first split of an expense uses the expense's ID as its own. Two tabs
 * saving at the same moment therefore write to the same place, and the
 * transaction lets only one of them through. Older splits have random IDs, so
 * the query looks for those.
 *
 * Throws PersonRemovedError if anyone in the split no longer exists. Reading
 * the people inside the transaction also covers someone being removed while the
 * split is being saved.
 */
export const saveRoommateSplit = async (db, uid, split, { repeat = false } = {}) => {
  const splits = collection(db, splitsPath(uid));
  const firstSplit = doc(splits, split.transactionId);

  const earlier = await getDocsFromServer(
    query(splits, where("transactionId", "==", split.transactionId)),
  );
  if (!earlier.empty && !repeat) throw new AlreadySplitError();

  await runTransaction(db, async (transaction) => {
    const taken = (await transaction.get(firstSplit)).exists();
    if (taken && !repeat) throw new AlreadySplitError();

    const people = await Promise.all(
      split.participants.map(({ roommateId }) =>
        transaction.get(doc(db, `users/${uid}/roommates/${roommateId}`)),
      ),
    );
    const removed = split.participants.filter((_, index) => !people[index].exists());
    if (removed.length > 0) throw new PersonRemovedError(removed);

    transaction.set(taken ? doc(splits) : firstSplit, {
      ...split,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
};

/**
 * Marks one person's share as paid. The list of people is saved as a whole, so
 * it is read again first to keep shares settled in another tab.
 */
export const settleRoommateShare = async (db, uid, splitId, roommateId) => {
  const splitRef = doc(db, `${splitsPath(uid)}/${splitId}`);
  await getDocFromServer(splitRef);

  await runTransaction(db, async (transaction) => {
    const saved = await transaction.get(splitRef);
    if (!saved.exists()) throw new Error("This split no longer exists.");

    transaction.update(splitRef, {
      participants: settleParticipant(saved.data().participants, roommateId),
      updatedAt: serverTimestamp(),
    });
  });
};
