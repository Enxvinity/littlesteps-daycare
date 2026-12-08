/**
 * Author: Micah Grace Ramos (profiles completed by Hardy Ahuja, December 8, 2026)
 * Date: December 5, 2026
 * File: src/content/staff-profiles.ts
 *
 * Description:
 * This file holds the educator profiles shown on the About & Staff page. Its
 * inputs are the details written by the team for each of the centre's five
 * staff members: name, role, Alberta certification level, years of experience,
 * and a short bio written in a plain, personal voice. Processing is limited to
 * exporting the data as a typed array so the page can map over it, and keeping
 * profiles in one place makes them easy to review for accuracy. The output is
 * the STAFF_PROFILES list rendered with initials avatars (no photos are stored
 * in this phase). The people are fictional demo staff for the class project.
 */

// ---- Shape of one profile ----
export type StaffProfile = {
  name: string;
  role: string;
  certification: string;
  yearsExperience: number;
  bio: string;
};

// ---- The five educators ----
export const STAFF_PROFILES: StaffProfile[] = [
  {
    name: "Priya Sandhu",
    role: "Owner and director",
    certification: "Level 3 Early Childhood Educator",
    yearsExperience: 12,
    bio: "Runs the office, does most of the tours, and still covers the toddler room when someone's out sick.",
  },
  {
    name: "Jordan Lee",
    role: "Toddler room lead",
    certification: "Level 3 Early Childhood Educator",
    yearsExperience: 6,
    bio: "Brings a ukulele to circle time most days. Very patient with toilet training.",
  },
  {
    name: "Amara Okonkwo",
    role: "Infant room lead",
    certification: "Level 3 Early Childhood Educator",
    yearsExperience: 9,
    bio: "Keeps the infant room calm and the bottle log spotless. Speaks English and Igbo.",
  },
  {
    name: "Daniel Reyes",
    role: "Preschool room lead",
    certification: "Level 2 Early Childhood Educator",
    yearsExperience: 4,
    bio: "Plans the nature walks and the weekly library trip. Big on letting kids get muddy.",
  },
  {
    name: "Hannah Becker",
    role: "Before & after school lead",
    certification: "Level 2 Early Childhood Educator",
    yearsExperience: 3,
    bio: "Walks the school-age group to and from school and runs the homework table after.",
  },
];
