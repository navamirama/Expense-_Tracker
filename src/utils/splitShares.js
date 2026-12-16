const toPaise = (amount) => Math.round(Number(amount || 0) * 100);
const toRupees = (paise) => paise / 100;

/**
 * Works out what each roommate owes for an expense the user has paid.
 *
 * When the user is included, their own share is returned as myShare and is
 * never owed by anyone. Amounts are calculated in paise, so the shares always
 * add up to the exact total.
 */
export const calculateShares = ({
  totalAmount,
  roommates,
  splitMode,
  customShares = {},
  includeMe,
}) => {
  const total = toPaise(totalAmount);

  if (roommates.length === 0 || total <= 0) {
    return { rows: [], myShare: 0, totalAssigned: 0, valid: false };
  }

  let amounts;
  if (splitMode === "equal") {
    const people = roommates.length + (includeMe ? 1 : 0);
    const base = Math.floor(total / people);
    const leftover = total - base * people;
    // Spare paise go to the user, or one each to the first roommates
    amounts = roommates.map((_, index) => base + (!includeMe && index < leftover ? 1 : 0));
  } else {
    amounts = roommates.map((roommate) => toPaise(customShares[roommate.id]));
  }

  const owed = amounts.reduce((sum, amount) => sum + amount, 0);
  const myShare = includeMe ? Math.max(total - owed, 0) : 0;

  return {
    rows: roommates.map((roommate, index) => ({
      roommateId: roommate.id,
      roommateName: roommate.name,
      amount: toRupees(amounts[index]),
    })),
    myShare: toRupees(myShare),
    totalAssigned: toRupees(owed + myShare),
    valid: amounts.every((amount) => amount > 0) && owed + myShare === total,
  };
};

export const settleParticipant = (participants = [], roommateId) =>
  participants.map((participant) =>
    participant.roommateId === roommateId ? { ...participant, settled: true } : participant,
  );
