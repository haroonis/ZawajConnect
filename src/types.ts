
export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

export enum Sect {
  Sunni = 'Sunni',
  Shia = 'Shia',
  Other = 'Other',
  NoPreference = 'No Preference',
}

export enum Religiosity {
  VeryPracticing = 'Very Practicing',
  Practicing = 'Practicing',
  SomewhatPracticing = 'Somewhat Practicing',
  NotPracticing = 'Not Practicing',
}

export enum MaritalStatus {
  Single = 'Single',
  Divorced = 'Divorced',
  Widowed = 'Widowed',
}

export interface PartnerPreferences {
  ageRange: { min: number; max: number };
  sect: Sect[];
  religiosity: Religiosity[];
  maritalStatus: MaritalStatus[];
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  email: string;
  city: string;
  country: string;
  sect: Sect;
  religiosity: Religiosity;
  maritalStatus: MaritalStatus;
  bio: string;
  preferences: PartnerPreferences;
  selectedPlanTitle?: string;
  consultationSlot?: string;
}
