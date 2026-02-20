import { User } from '../../user/model/user';

export class EventCoachSubstitutionRequest {
  substitutionId!: User['id'];
  description!: string;
  sendNotification?: boolean;
}
