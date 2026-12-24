/* 소개 */
export interface ProfileType {
  skills: string[];
}

// /* 학력 */
// export interface EducationType {
//   degree: string;
//   major: string;
//   institution: string;
//   start_at: string;
//   end_at?: string;
// }

// /* 자격증 */
// export interface CertificationType {
//   name: string;
//   date: string;
//   issuer: string;
// }

// /* 주요 역량 */
// export interface SkillsType {
//   frontend: {
//     name: string;
//     capabilities: string[]; // markdown
//   }[];
//   infra: string[];
//   design: string[];
//   backend: string[];
// }

// label: 지정하면 url 페이지를 읽지 않고 title로 사용
// title: 데이터 로드 시 url 문서의 <title>로 기본 지정
export type TitledLinkType = { url: string; label?: string; title?: string };
/* 프로젝트 */
export type ProjectTypeValue =
  | "team"
  | "personal"
  | "side"
  | "service"
  | "other";
export interface ProjectType {
  title: string;
  type: ProjectTypeValue;
  repo_url?: string;
  site_url?: string;
  is_active?: boolean;
  start_at: string;
  end_at?: string;
  images?: string[];
  stacks: string[];
  features: { title: string; details?: string[] }[]; // markdown
  links?: TitledLinkType[];
}

/* 경력 */
export interface ExperienceType {
  company: string;
  position: string;
  job_title: string;
  start_at: string;
  end_at?: string;
  responsibilities: string[]; // markdown
  stacks: string[];
  description?: string[]; // markdown
  links?: TitledLinkType[];
}

/* 교육(훈련) */
export interface TrainingType {
  name: string;
  start_at: string;
  end_at?: string;
  institution: string;
  description?: string[]; // markdown
  links?: TitledLinkType[];
}

/* 강의 */
export interface CourseType {
  title: string;
  instructor: string;
  url?: string;
  is_completed: boolean;
}

/* Bottom: Problems */
export interface ProblemType {
  /** error: 경고(원형 X), warning: 주의(삼각형 !) */
  type: "error" | "warning";
  message: string;
}

/* Bottom: Output */
export interface OutputType {
  version: string;
  features: string[];
}
