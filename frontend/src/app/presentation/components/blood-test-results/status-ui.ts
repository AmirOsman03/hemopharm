import { ResultStatus } from '../../../domain/blood-test/result-view';

export function tagLabel(status: ResultStatus): string {
  switch (status) {
    case 'HIGH':
      return 'HIGH ▲';
    case 'LOW':
      return 'LOW ▼';
    case 'ABNORMAL':
      return 'ABNORMAL';
    default:
      return 'OK';
  }
}

export function tagClass(status: ResultStatus): string {
  switch (status) {
    case 'HIGH':
    case 'LOW':
    case 'ABNORMAL':
      return 'bg-rose-50 text-rose-700 border border-rose-200/80';
    default:
      return 'text-slate-500';
  }
}
