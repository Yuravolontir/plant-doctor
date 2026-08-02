// Auth Types
export interface User {
  Id: number;
  Email: string;
  CreatedAt: string;
}

export interface AuthResponse {
  Token: string;
  User: User;
}

// Plant Types
export interface PlantSummaryDto {
  Id: number;
  Name: string;
  Species?: string;
  PhotoUrl?: string;
  NextWateringDate?: string;
  HealthStatus: string;
  DaysUntilWatering: number;
}

export interface WateringInfo {
  Frequency: string;
  Instructions: string;
  FrequencyDays: number;
}

export interface HealthInfo {
  Status: string;
  Description?: string;
  Issues: string[];
}

export interface CareInfo {
  Light?: string;
  Humidity?: string;
  Temperature?: string;
  Tips: string[];
}

export interface PlantAIAnalysis {
  Species: string;
  Watering: WateringInfo;
  Health: HealthInfo;
  Care: CareInfo;
}

export interface PlantDetailDto {
  Id: number;
  Name: string;
  Species?: string;
  PhotoUrl?: string;
  WateringFrequency: number;
  LastWateredDate?: string;
  NextWateringDate?: string;
  HealthStatus: string;
  LightRequirement?: string;
  HumidityRequirement?: string;
  TemperatureRequirement?: string;
  CreatedAt: string;
  AIAnalysis?: PlantAIAnalysis;
}

// Watering Types
export interface WateringLogDto {
  Id: number;
  PlantId: number;
  WateredAt: string;
  Notes?: string;
}

// Notification Types
export interface NotificationDto {
  Id: number;
  PlantId: number;
  Type: string;
  ScheduledDate: string;
  IsSent: boolean;
  CreatedAt: string;
  PlantName?: string;
  PlantPhotoUrl?: string;
}
