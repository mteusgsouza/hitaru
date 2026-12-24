import { loadActivity, type ActivityDeps } from '../reports/activity';
import { calendarDays, type StudyCalendar } from '../reports/calendar';
import { periodAt } from '../reports/periods';

/** O mês que contém `day`, com o tempo e o que foi feito em cada dia. */
export class GetStudyCalendar {
  constructor(private readonly deps: ActivityDeps) {}

  async execute(day: Date): Promise<StudyCalendar> {
    const month = periodAt('month', day);
    const history = await loadActivity(this.deps, month);
    return { month: month.start, days: calendarDays(month, history) };
  }
}
