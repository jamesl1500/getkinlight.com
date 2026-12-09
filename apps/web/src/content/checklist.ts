// The free care handoff checklist. Used by the landing page preview, the
// printable page, and the delivery email.

export const CHECKLIST_TITLE = "The family care handoff checklist";

export const CHECKLIST_SUMMARY =
  "One page to fill in before someone else takes a turn caring: who to call, what is due, and what is normal for this person.";

export type ChecklistSection = {
  title: string;
  why: string;
  items: string[];
};

export const checklist: ChecklistSection[] = [
  {
    title: "People to call",
    why: "The person taking over should never have to search for a number.",
    items: [
      "Main family contact, with a backup",
      "Doctor or care team, and the after-hours line",
      "Pharmacy name, phone number, and address",
      "A neighbor or friend who can check in",
      "Where the emergency information is kept",
    ],
  },
  {
    title: "Medicines and routines",
    why: "Copy names and amounts exactly as they appear on the label.",
    items: [
      "Each medicine, the amount, and when it is taken",
      "Which ones need food, water, or a set time",
      "Where medicines are kept and how they are organized",
      "When the next refill is due",
      "Anything that has changed in the last two weeks",
    ],
  },
  {
    title: "What a normal day looks like",
    why: "Knowing what is usual makes it easier to notice what is not.",
    items: [
      "Wake-up, meal, and bedtime routines",
      "Food likes, dislikes, and anything to avoid",
      "How they get around, and any help they need",
      "Things that comfort them, and things that upset them",
      "Signs that something is wrong for this person",
    ],
  },
  {
    title: "Coming up",
    why: "Write dates in full so nothing is left to memory.",
    items: [
      "Appointments in the next two weeks, with addresses",
      "Who is driving, and what to bring",
      "Deliveries, visits, or services that are expected",
      "Bills or forms that need attention",
    ],
  },
  {
    title: "Supplies and the home",
    why: "Running out is one of the most common causes of a hard day.",
    items: [
      "Supplies that are running low",
      "Where spare keys, chargers, and mobility aids are",
      "How to work the heating, alarms, or any equipment",
      "Pets, plants, and anything else that needs looking after",
    ],
  },
  {
    title: "Before you hand over",
    why: "A two-minute check saves a worried phone call later.",
    items: [
      "How today went, in a sentence or two",
      "Anything you are unsure about or want watched",
      "When you will check in, and how",
      "Where the latest version of this list lives",
    ],
  },
];
