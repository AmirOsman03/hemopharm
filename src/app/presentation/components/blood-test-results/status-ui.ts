import { ResultStatus } from '../../../domain/blood-test/result-view';

export function tagLabel(status: ResultStatus): string {
  switch (status) {
    case 'HIGH':
      return 'HIGH ▲';
    case 'LOW':
      return 'LOW ▼';
    case 'BORDERLINE':
      return 'BORDERLINE';
    case 'ABNORMAL':
      return 'ABNORMAL';
    default:
      return 'OK';
  }
}

export function tagClass(status: ResultStatus): string {
  switch (status) {
    case 'BORDERLINE':
      return 'bg-amber-50 text-amber-700 border border-amber-200/80';
    case 'HIGH':
    case 'LOW':
    case 'ABNORMAL':
      return 'bg-rose-50 text-rose-700 border border-rose-200/80';
    default:
      return 'text-slate-500';
  }
}
