import * as activity from "./activity";
import * as comments from "./comments";
import * as members from "./members";
import * as notifications from "./notifications";
import * as projects from "./projects";
import * as tasks from "./tasks";
import * as workspace from "./workspace";

/** The only way to read or change saved data. */
export const api = { activity, comments, members, notifications, projects, tasks, workspace };

export { ApiError, toApiError, validate, type ApiErrorCode } from "./errors";
export type { ChangeSet, Deleted } from "./database";
export type { Mutation } from "./request";
export { configureSimulation, failNext, resetSimulation } from "./simulation";
export { STORAGE_KEY, type StorageNotice } from "./storage";
