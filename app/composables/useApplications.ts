import { demoApplications, type Application } from '~/data/applications';
export const useApplications = () => useState<Application[]>('demo-applications', () => demoApplications.map((item) => ({ ...item })));
