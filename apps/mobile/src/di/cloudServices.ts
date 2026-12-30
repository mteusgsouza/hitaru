import {
  CheckDeckUpdate,
  ConfirmSignUp,
  DeleteAccount,
  DeleteTraining,
  GetAccess,
  GetAccountStatus,
  GetPublishPreview,
  GetReminderStatus,
  HasSession,
  PublishDeck,
  RefreshReminders,
  ReportDeck,
  RequestPasswordReset,
  ResendConfirmation,
  ResetPassword,
  ScheduleTrainingReminders,
  SetReminderSettings,
  SignIn,
  SignOut,
  SignUp,
  SocialSignIn,
  SyncProgress,
  UnpublishDeck,
  UpdateCatalogDeck,
  type Clock,
  type GetWeeklyChallenge,
} from '@hitaru/core';
import type { Adapters } from './adapters';

type Deps = Adapters & { clock: Clock };

export function reminderServices(deps: Deps, challenge: GetWeeklyChallenge) {
  const refresh = new RefreshReminders({ ...deps, challenge });
  return {
    refreshReminders: refresh,
    scheduleTraining: new ScheduleTrainingReminders({ ...deps, refresh }),
    deleteTraining: new DeleteTraining({ ...deps, refresh }),
    getReminderStatus: new GetReminderStatus(deps),
    setReminderSettings: new SetReminderSettings({ ...deps, refresh }),
  };
}

export function communityServices(deps: Deps) {
  return {
    getPublishPreview: new GetPublishPreview(deps),
    publishDeck: new PublishDeck(deps),
    unpublishDeck: new UnpublishDeck(deps),
    reportDeck: new ReportDeck(deps),
    checkDeckUpdate: new CheckDeckUpdate(deps),
    updateCatalogDeck: new UpdateCatalogDeck(deps),
  };
}

export function accountServices(deps: Deps) {
  const syncProgress = new SyncProgress(deps);
  const accountDeps = { ...deps, syncProgress };
  return {
    syncProgress,
    signIn: new SignIn(accountDeps),
    signUp: new SignUp(accountDeps),
    confirmSignUp: new ConfirmSignUp(accountDeps),
    socialSignIn: new SocialSignIn(accountDeps),
    signOut: new SignOut(accountDeps),
    resendConfirmation: new ResendConfirmation(deps),
    requestPasswordReset: new RequestPasswordReset(deps),
    resetPassword: new ResetPassword(accountDeps),
    deleteAccount: new DeleteAccount(accountDeps),
    getAccountStatus: new GetAccountStatus(deps),
    getAccess: new GetAccess(deps),
    hasSession: new HasSession(deps),
    hasAccounts: deps.cloud !== null,
  };
}
