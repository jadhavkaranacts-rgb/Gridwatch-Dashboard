import { AnomalyRepo } from '../modules/anomalies/anomaly.repo';

const repo = new AnomalyRepo();

setInterval(async () => {
  console.log('\n🚨 ESCALATION WORKER START ==========');

  try {
    const alerts = await repo.getAlertsForEscalation();

    for (const alert of alerts) {

      // 1. insert log FIRST
      await repo.insertEscalation({
        alert_id: alert.alert_id,
        escalated_to: alert.supervisor_id
      });

      // 2. then assign
      await repo.assignAlert(alert.alert_id, alert.supervisor_id);

      console.log(`🔥 Escalated alert ${alert.alert_id}`);
    }

  } catch (err) {
    console.error('Escalation Worker Error:', err);
  }

}, 30000); // every 30 sec
