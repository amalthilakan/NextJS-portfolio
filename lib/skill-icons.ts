import type { ElementType } from 'react';
import {
    FaPython, FaJava, FaHtml5, FaCss3Alt, FaJs, FaReact,
    FaNodeJs, FaDatabase, FaGitAlt,
} from 'react-icons/fa';
import {
    SiTypescript, SiDjango, SiMongodb, SiSqlite, SiTensorflow, SiPandas,
    SiAxios, SiRedux, SiExpress, SiC, SiCplusplus, SiPostgresql, SiMysql,
    SiNextdotjs, SiTailwindcss, SiDocker, SiFlask, SiFastapi, SiFirebase,
    SiFigma, SiPostman, SiLinux, SiNumpy, SiScikitlearn, SiPytorch, SiKotlin,
    SiAndroid, SiVercel, SiGithub, SiRedis, SiGraphql, SiBootstrap, SiJquery,
    SiExpo, SiOpencv, SiJupyter, SiNginx, SiCelery, SiPhp, SiFlutter, SiDart,
    SiSwift, SiGo, SiRust, SiAmazonwebservices, SiGooglecloud, SiSupabase,
    SiPrisma, SiVite, SiSass,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { TbApi, TbBrandReactNative } from 'react-icons/tb';

/** Icon keys stored in data/skills.json. Add new icons here to make them selectable in the admin panel. */
export const SKILL_ICONS: Record<string, ElementType> = {
    python: FaPython, c: SiC, cplusplus: SiCplusplus, java: FaJava,
    javascript: FaJs, typescript: SiTypescript, kotlin: SiKotlin, dart: SiDart,
    swift: SiSwift, go: SiGo, rust: SiRust, php: SiPhp,
    react: FaReact, reactnative: TbBrandReactNative, nextjs: SiNextdotjs,
    nodejs: FaNodeJs, express: SiExpress, django: SiDjango, flask: SiFlask,
    fastapi: SiFastapi, celery: SiCelery, flutter: SiFlutter, expo: SiExpo,
    android: SiAndroid,
    html: FaHtml5, css: FaCss3Alt, sass: SiSass, tailwind: SiTailwindcss,
    bootstrap: SiBootstrap, jquery: SiJquery, redux: SiRedux, axios: SiAxios,
    api: TbApi, graphql: SiGraphql, vite: SiVite,
    database: FaDatabase, sqlite: SiSqlite, mongodb: SiMongodb,
    postgresql: SiPostgresql, mysql: SiMysql, redis: SiRedis,
    firebase: SiFirebase, supabase: SiSupabase, prisma: SiPrisma,
    git: FaGitAlt, github: SiGithub, vscode: VscVscode, docker: SiDocker,
    linux: SiLinux, nginx: SiNginx, postman: SiPostman, figma: SiFigma,
    vercel: SiVercel, aws: SiAmazonwebservices, gcp: SiGooglecloud,
    tensorflow: SiTensorflow, pytorch: SiPytorch, scikitlearn: SiScikitlearn,
    pandas: SiPandas, numpy: SiNumpy, opencv: SiOpencv, jupyter: SiJupyter,
};

export const SKILL_ICON_KEYS = Object.keys(SKILL_ICONS).sort();
