export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
  address: string;
}

export interface ProfessionalInfo {
  department: string;
  designation: string;
  employmentType: string;
  salary: number | null;
  joiningDate: string;
}

export interface Education {
  degree: string;
  institution: string;
  passingYear: number | null;
  percentage: number | null;
}

export interface Employee {
  id: string;
  personal: PersonalInfo;
  professional: ProfessionalInfo;
  education: Education[];
}

export type EmployeeData = Omit<Employee, 'id'>;

export const DEPARTMENTS = ['Engineering', 'Finance', 'Human Resources', 'Marketing', 'Sales'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'];
export const GENDERS = ['Female', 'Male', 'Other'];
