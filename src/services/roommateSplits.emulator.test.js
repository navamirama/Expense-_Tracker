/* global process */
import { deleteApp, initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocsFromServer,
  getFirestore,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  AlreadySplitError,
  PersonRemovedError,
  saveRoommateSplit,
  settleRoommateShare,
} from "./roommateSplits";

// Needs a running Firestore emulator. `npm run test:emulator` starts one.
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
const rounds = Array.from({ length: 20 }, (_, index) => index);

describe.skipIf(!emulatorHost)("saving splits from two tabs at once", () => {
  const uid = `user-${Date.now()}`;
  const path = `users/${uid}/roommateSplits`;
  let apps;
  let tabA;
  let tabB;

  const openTab = (name) => {
    const app = initializeApp({ projectId: "demo-expense", apiKey: "none" }, name);
    const db = getFirestore(app);
    const [host, port] = emulatorHost.split(":");
    connectFirestoreEmulator(db, host, Number(port), { mockUserToken: { sub: uid } });
    return { app, db };
  };

  const makeSplit = (transactionId) => ({
    transactionId,
    totalAmount: 900,
    participants: [
      { roommateId: "asha", roommateName: "Asha", amount: 300, settled: false },
      { roommateId: "ben", roommateName: "Ben", amount: 300, settled: false },
    ],
  });
  const savedSplits = async (transactionId) =>
    (
      await getDocsFromServer(
        query(collection(tabA, path), where("transactionId", "==", transactionId)),
      )
    ).docs;

  const personIn = (tab, id) => doc(tab, `users/${uid}/roommates/${id}`);

  beforeAll(async () => {
    apps = [openTab("tab-a"), openTab("tab-b")];
    [tabA, tabB] = apps.map(({ db }) => db);
    await setDoc(personIn(tabA, "asha"), { name: "Asha" });
    await setDoc(personIn(tabA, "ben"), { name: "Ben" });
  });
  afterAll(() => Promise.all((apps ?? []).map(({ app }) => deleteApp(app))));

  it("saves only one split when both tabs save the same expense", async () => {
    for (const round of rounds) {
      const expense = `race-${round}`;
      const results = await Promise.allSettled([
        saveRoommateSplit(tabA, uid, makeSplit(expense)),
        saveRoommateSplit(tabB, uid, makeSplit(expense)),
      ]);

      expect(results.map(({ status }) => status).sort()).toEqual(["fulfilled", "rejected"]);
      expect(results.find(({ reason }) => reason).reason).toBeInstanceOf(AlreadySplitError);
      expect(await savedSplits(expense)).toHaveLength(1);
    }
  }, 60000);

  it("refuses when an older split of the expense has a random ID", async () => {
    await addDoc(collection(tabA, path), makeSplit("older"));

    await expect(saveRoommateSplit(tabB, uid, makeSplit("older"))).rejects.toBeInstanceOf(
      AlreadySplitError,
    );
    expect(await savedSplits("older")).toHaveLength(1);
  });

  it("adds a repeat without replacing the first split", async () => {
    await saveRoommateSplit(tabA, uid, makeSplit("repeat"));
    await saveRoommateSplit(tabB, uid, { ...makeSplit("repeat"), totalAmount: 100 }, { repeat: true });

    const amounts = (await savedSplits("repeat")).map((saved) => saved.data().totalAmount);
    expect(amounts.sort()).toEqual([100, 900]);
  });

  it("refuses a split with a person who was removed in another tab", async () => {
    await setDoc(personIn(tabA, "chitra"), { name: "Chitra" });
    const split = makeSplit("removed");
    split.participants.push({ roommateId: "chitra", roommateName: "Chitra", amount: 1, settled: false });
    await deleteDoc(personIn(tabB, "chitra"));

    const saving = saveRoommateSplit(tabA, uid, split);

    await expect(saving).rejects.toBeInstanceOf(PersonRemovedError);
    await expect(saving).rejects.toMatchObject({ names: ["Chitra"] });
    expect(await savedSplits("removed")).toHaveLength(0);
  });

  it("keeps both payments when each tab settles a different person", async () => {
    for (const round of rounds) {
      const expense = `settle-${round}`;
      await saveRoommateSplit(tabA, uid, makeSplit(expense));

      await Promise.all([
        settleRoommateShare(tabA, uid, expense, "asha"),
        settleRoommateShare(tabB, uid, expense, "ben"),
      ]);

      const saved = await getDocFromServer(doc(tabA, path, expense));
      expect(saved.data().participants.map(({ settled }) => settled)).toEqual([true, true]);
    }
  }, 120000);

  it("does not bring back a split that was deleted in another tab", async () => {
    await expect(settleRoommateShare(tabA, uid, "deleted", "asha")).rejects.toThrow("no longer exists");
    expect((await getDocFromServer(doc(tabA, path, "deleted"))).exists()).toBe(false);
  });
});
