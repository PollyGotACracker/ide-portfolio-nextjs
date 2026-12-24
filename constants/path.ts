import CONFIG from "./config";

export const PATHS = {
  HOME: "/",
  COURSES: "/courses",
  PROJECTS: "/projects",
  IMAGES: "/images",
  get EXTERNAL_BLOG() {
    return CONFIG.NEXT_PUBLIC_BLOG_URL!.toString();
  },
  FILES: "/files",
};

export const PRIVATE_PATHS = {
  PORTFOLIO: "/portfolio",
};

export const TOY_TYPE = "toy";
export const TOY_QUERY = `?type=${TOY_TYPE}`;
export const searchPath = (dev: boolean) =>
  dev ? "/search.dev.json" : "/search.json";
export const portfolioPdfPath = (dev: boolean) =>
  dev ? "/files/portfolio.dev.pdf" : "/files/portfolio.pdf";
