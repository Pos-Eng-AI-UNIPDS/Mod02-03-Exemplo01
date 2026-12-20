export class TFVisorController {
  constructor({ tfVisorView, events }) {
    events.onTrainModel(() => tfVisorView.resetDashboard());
    events.onTFVisLogs(log => tfVisorView.handleTrainingLog(log));
  }
  static init(deps) { return new TFVisorController(deps); }
}
