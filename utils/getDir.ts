import path from 'path';
import CONFIG from '@/constants/config';
import { DATA_DIR_DEV, DATA_DIR_PROD } from '@/constants/dir';

export default function getDir(...paths: string[]) {
  // pdf:dev는 빌드 결과(production)로 실행하지만 개발 데이터를 사용
  const isProdData = CONFIG.IS_PROD && process.env.DATA_ENV !== "dev";
  const dataDir = isProdData ? DATA_DIR_PROD : DATA_DIR_DEV;
  const resultPath = path.join(process.cwd(), ...dataDir, ...paths);
  return resultPath;
}
