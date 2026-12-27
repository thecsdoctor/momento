import { circleSignups, teamEnquiries } from "@db/schema";
import { getDb } from "./connection";

export async function createCircleSignup(data: {
  name: string;
  email: string;
  circleName: string;
  plan: string;
  consent: boolean;
}) {
  await getDb().insert(circleSignups).values(data);
}

export async function createTeamEnquiry(data: {
  name: string;
  email: string;
  company: string;
  employeeCount: number;
  message?: string;
  consent: boolean;
}) {
  await getDb().insert(teamEnquiries).values({
    ...data,
    message: data.message || null,
  });
}
