// One entry per audience landing page (/for/<slug>). Keep every claim to things
// the product does today.

export type Audience = {
  slug: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  lead: string;
  problems: Array<{ title: string; body: string }>;
  example: Array<{ title: string; detail: string }>;
  questions: Array<{ q: string; a: string }>;
};

export const audiences: Audience[] = [
  {
    slug: "aging-parents",
    navLabel: "Caring for a parent",
    metaTitle: "Organize care for an aging parent with your family",
    metaDescription:
      "Share appointments, medication times, check-ins, and jobs with brothers, sisters, and caregivers. One private family space, free to start.",
    eyebrow: "For adult children",
    headline: "Look after Mom or Dad without one person carrying it all",
    lead: "Put appointments, medication times, and daily check-ins where every brother, sister, and caregiver can see them.",
    problems: [
      {
        title: "“Did anyone take Dad to the doctor?”",
        body: "The shared calendar shows what is booked and who is taking it on.",
      },
      {
        title: "Updates get lost in group chats",
        body: "Check-ins and care notes stay together in date order, so you can look back.",
      },
      {
        title: "The same person does everything",
        body: "Give jobs an owner, so the pharmacy run is not always yours.",
      },
    ],
    example: [
      { title: "Morning check-in", detail: "Slept well and ate breakfast" },
      { title: "Eye clinic, 2:30pm", detail: "Sam is driving" },
      { title: "Supply list", detail: "Reading glasses wipes, tissues" },
    ],
    questions: [
      {
        q: "My parent is not good with technology. Is that a problem?",
        a: "No. Your parent does not need an account. The people helping can keep the record for them.",
      },
      {
        q: "Can my brother who lives far away see what is going on?",
        a: "Yes. Invite him to the household and he can read updates and add his own.",
      },
    ],
  },
  {
    slug: "children-with-additional-needs",
    navLabel: "A child with extra needs",
    metaTitle: "Coordinate care for a child with additional needs",
    metaDescription:
      "Keep therapy times, routines, medication times, and notes in step between parents, grandparents, and caregivers.",
    eyebrow: "For parents",
    headline: "Keep everyone around your child on the same page",
    lead: "Routines matter. Share them once with parents, grandparents, and caregivers, and update them in one place.",
    problems: [
      {
        title: "Handovers take for ever",
        body: "A caregiver can read today’s notes and schedule before they arrive.",
      },
      {
        title: "Appointments pile up",
        body: "Therapy, school meetings, and clinic visits sit on one family calendar.",
      },
      {
        title: "Small details matter",
        body: "Note what helped today and what did not, while you still remember.",
      },
    ],
    example: [
      { title: "After school", detail: "Quiet time before homework" },
      { title: "Speech therapy, 4pm", detail: "Grandma is collecting" },
      { title: "Note from this morning", detail: "New shoes were a success" },
    ],
    questions: [
      {
        q: "Who can see information about my child?",
        a: "Only the people you invite to your household. You can remove anyone at any time.",
      },
      {
        q: "Is Kinlight a medical record?",
        a: "No. It is a family notebook and planner. Keep following your care team’s official records and advice.",
      },
    ],
  },
  {
    slug: "recovery-at-home",
    navLabel: "Recovery at home",
    metaTitle: "Plan help for someone recovering at home",
    metaDescription:
      "After a hospital stay, share the medication times, meals, visits, and jobs so friends and family can help without constant phone calls.",
    eyebrow: "After a hospital stay",
    headline: "Line up help for the first weeks back home",
    lead: "Write down the medication times, meals, and visits once, then let friends and family pick up what they can.",
    problems: [
      {
        title: "Everyone asks how they can help",
        body: "Point them at the job list and the supply list.",
      },
      {
        title: "New instructions to remember",
        body: "Put medication times and follow-up visits on the shared schedule.",
      },
      {
        title: "The phone never stops",
        body: "Post one update and the household can read it.",
      },
    ],
    example: [
      { title: "Medication, 8am", detail: "As written on the label" },
      { title: "Lunch drop-off", detail: "Priya is bringing soup" },
      {
        title: "Follow-up visit, Friday",
        detail: "Take the discharge letter",
      },
    ],
    questions: [
      {
        q: "We only need this for a few weeks. Is that all right?",
        a: "Yes. The free plan covers one household with up to five people, and you can delete your account when you are done.",
      },
      {
        q: "Will Kinlight tell us what to do medically?",
        a: "No. Kinlight keeps your family organized. For medical questions, contact your care team or emergency services.",
      },
    ],
  },
  {
    slug: "long-distance-caregivers",
    navLabel: "Caring from far away",
    metaTitle: "Long-distance caregiving: stay involved from anywhere",
    metaDescription:
      "See check-ins, appointments, and messages from the people on the ground, and take on the jobs you can do from a distance.",
    eyebrow: "For family who live away",
    headline: "Far away, and still part of the care",
    lead: "Read how the day went, see what is coming up, and take on the calls and orders you can handle from where you are.",
    problems: [
      {
        title: "You only hear when something goes wrong",
        body: "Everyday check-ins show you the ordinary days too.",
      },
      {
        title: "It is hard to know how to help",
        body: "The job list shows what is still open.",
      },
      {
        title: "Time zones get in the way",
        body: "Updates wait for you. No need to catch someone on the phone.",
      },
    ],
    example: [
      {
        title: "Check-in from the caregiver",
        detail: "Cheerful, short walk done",
      },
      { title: "Your job", detail: "Reorder prescription by Thursday" },
      { title: "Household message", detail: "Photos from Sunday lunch soon" },
    ],
    questions: [
      {
        q: "Will I get flooded with notifications?",
        a: "No. Updates wait in your household for you to read when it suits you.",
      },
      {
        q: "Can a paid caregiver use it too?",
        a: "Yes. Invite them as a caregiver. Anyone in a household can read its shared records, so invite only people who should see them.",
      },
    ],
  },
];

export function getAudience(slug: string) {
  return audiences.find((audience) => audience.slug === slug);
}
