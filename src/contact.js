// This is the only place the email lives: every "Email me" button reads it.
export const CONTACT_EMAIL='harshithreddyi1289@gmail.com';
export const EMAIL_SUBJECT='Video editing enquiry';
// A plan name (e.g. "Growth plan") is added to the subject when given.
const subjectFor=(plan='')=>plan?`${EMAIL_SUBJECT}: ${plan}`:EMAIL_SUBJECT;
export const emailHref=(plan='')=>`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectFor(plan))}`;
// Opens a Gmail compose window in the browser (works without a desktop mail app).
export const gmailHref=(plan='')=>`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subjectFor(plan))}`;
export const emailIsPlaceholder=()=>!/^[^\s@[\]]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL);
