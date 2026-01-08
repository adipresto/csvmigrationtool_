import { setDefaultTimeout } from "@cucumber/cucumber";
import './types/cucumber';
import './support/helper';

setDefaultTimeout(10 * 1000);

export * from "./step_def/login.step";
export * from "./types/cucumber";
