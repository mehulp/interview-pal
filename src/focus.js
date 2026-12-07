// A temporary question selection for this page visit only: "Practise weak questions" on the History tab and "Practise this
// question" in the Questions library hand their questions to the Interview setup through here. It lives in memory only (never saved, nothing added to the library), like the
// Study Hub link's pack (see planlink.js for the same small pattern).
//   focus: { name, questions: [library questions, each with its set name], pending } or null
//   pending: true until a session is started from it, so setup ticks only it (once).
let focus = null;
const listeners = [];

export const getFocus = () => focus;
export function setFocus(name, questions) {
  focus = questions.length ? { name, questions, pending: true } : null;
  listeners.forEach((fn) => fn(focus));
}
export const onFocusChange = (fn) => { listeners.push(fn); };
