export type DocBlock =
  | { type: "chapter"; no: string; title: string; first?: boolean }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "para"; text: string; bold?: boolean; indent?: boolean }
  | { type: "bullet"; text: string; level?: number }
  | { type: "numbered"; prefix: string; text: string; level?: number }
  | { type: "code"; lines: string[] }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][]; colWidths?: number[] }
  | { type: "figure"; file: string; caption: string; maxW?: number; maxH?: number }
  | { type: "gantt"; caption: string }
  | { type: "pageBreak" };

export interface BriefData {
  project: {
    slug: string;
    title_lo: string;
    title_en: string;
    academic_year: string;
    defense_date_lo: string;
  };
  university: {
    name_lo: string;
    name_en: string;
    logo: string;
    faculty_lo: string;
    faculty_en: string;
    department_lo: string;
    department_en: string;
    degree_lo: string;
    degree_en: string;
    major_lo: string;
    city_lo: string;
  };
  organization: {
    name_lo: string;
    address_lo: string;
    phone: string;
    business_type: string;
  };
  students: Array<{
    name_lo: string;
    name_en: string;
    student_id: string;
    dob_lo: string;
    birthplace_lo: string;
    address_lo: string;
    education: string[];
    phone: string;
    email: string;
  }>;
  advisor: { name_lo: string; name_en: string };
  committee: Array<{ name_lo: string; role_lo: string }>;
}
