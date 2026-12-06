export const FEEDBACK_AXES = [0, 1, 2];
const PID_COLUMNS = 4;

export function feedbackReversed(ratePid, savedReversal) {
  return savedReversal ?? FEEDBACK_AXES.map((axis) => ratePid[axis * PID_COLUMNS] < 0);
}

export function convertFeedbackFormat(tuning, separateReversal) {
  if (Array.isArray(tuning.feedbackReversed) === separateReversal) return tuning;

  const reversed = feedbackReversed(tuning.ratePid, tuning.feedbackReversed);
  // The signed centi-unit range can represent -327.68 but not +327.68.
  const negateGain = (value) => Math.min(327.67, -value);
  return {
    ratePid: tuning.ratePid.map((value, index) => {
      const axis = Math.floor(index / PID_COLUMNS);
      return reversed[axis] && index % PID_COLUMNS < 3 ? negateGain(value) : value;
    }),
    rateFeedforward: tuning.rateFeedforward.map((value, axis) => reversed[axis] ? negateGain(value) : value),
    feedbackReversed: separateReversal ? reversed : null,
  };
}
