// This is the only place the email lives: every "Email me" button reads it.
export const CONTACT_EMAIL='harshithreddyi1289@gmail.com';
export const EMAIL_SUBJECT='Video editing enquiry';
// A plan name (e.g. "Growth plan") is added to the subject when given.
export const emailHref=(plan='')=>`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(plan?`${EMAIL_SUBJECT}: ${plan}`:EMAIL_SUBJECT)}`;
export const emailIsPlaceholder=()=>!/^[^\s@[\]]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_EMAIL);
