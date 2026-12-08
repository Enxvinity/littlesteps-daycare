/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/content/staff-profiles.ts
 *
 * Description:
 * This file will hold the educator profiles shown on the About & Staff page.
 * Its inputs are the details written by the team for each of the centre's five
 * staff members: name, role, Alberta certification level, years of experience,
 * and a short friendly bio. Processing is limited to exporting the data as a
 * typed array so the page can map over it, and keeping profiles in one place
 * makes them easy to review for accuracy. The output is the STAFF_PROFILES list
 * rendered with initials avatars (no photos are stored in this phase).
 */

export type StaffProfile = {
  name: string;
  role: string;
  certification: string;
  yearsExperience: number;
  bio: string;
};

export const STAFF_PROFILES: StaffProfile[] = [
  {
    name: "Priya Sandhu",
    role: "Owner & Centre Director",
    certification: "Early Childhood Educator Certificate (Level 3)",
    yearsExperience: 12,
    bio: "Priya opened LittleSteps to give Calgary families a centre that feels like an extension of home.",
  },
  {
    name: "Jordan Lee",
    role: "Toddler Room Lead",
    certification: "Early Childhood Educator Certificate (Level 3)",
    yearsExperience: 6,
    bio: "Jordan loves music, mud kitchens, and helping toddlers find their words.",
  },

  {
    name: "[Infant room educator]",
    role: "Infant Room Lead",
    certification: "[Certification level]",
    yearsExperience: 0,
    bio: "[One friendly sentence about this educator.]",
  },
  {
    name: "[Preschool room educator]",
    role: "Preschool Room Lead",
    certification: "[Certification level]",
    yearsExperience: 0,
    bio: "[One friendly sentence about this educator.]",
  },
  {
    name: "[Before & after school educator]",
    role: "Before & After School Lead",
    certification: "[Certification level]",
    yearsExperience: 0,
    bio: "[One friendly sentence about this educator.]",
  },
];
