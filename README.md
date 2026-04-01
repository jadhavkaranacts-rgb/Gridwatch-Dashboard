# GridWatch — Real-Time Infrastructure Anomaly Detection Platform

## 1. Setup

### Prerequisites

* Node.js (v20+)
* PostgreSQL
* npm or yarn

### Steps to Run

```bash
# Clone repo
git clone <repo-url>
cd gridwatch

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Run database migrations / schema
psql -U <user> -d <db> -f schema.sql

# Start backend
npm run dev

# Start frontend
cd frontend
npm install
npm run dev
```

---

## 2. Architecture

### Data Flow

1. **Ingestion**

   * Client sends batch readings → `POST /ingest`
   * Readings are **stored immediately (durable write)**
   * API responds within target latency (<200ms)

2. **Async Processing**

   * Readings are pushed to an **in-memory queue**
   * Worker consumes queue in batches

3. **Anomaly Detection**

   * Rule A: Threshold breach
   * Rule B: Rate-of-change spike
   * Rule C: Silence detection (separate scheduler)

4. **Alert Creation**

   * Each anomaly creates an alert
   * Alerts stored with severity + status

5. **Escalation**

   * Critical alerts not acknowledged within 5 minutes are escalated
   * Escalation is executed once and logged

6. **Real-Time Updates**

   * Socket.IO emits:

     * `alert_created`
     * `alert_updated`
   * Clients receive updates without polling

---

## 3. Schema Decisions

### Key Tables

* `readings`
  Stores all sensor data (append-only, time-series optimized)

* `anomaly_rules`
  Configurable per-sensor thresholds and behavior

* `anomalies`
  Each rule trigger creates a record

* `alerts`
  Represents actionable units for operators

* `alert_logs`
  Append-only audit trail for status transitions

* `suppressions`
  Time-window based alert suppression

* `escalation_log`
  Tracks escalation events (ensures single escalation per alert)

---

### Indexing Strategy

* `readings(sensor_id, timestamp DESC)` → fast history queries
* `alerts(sensor_id, status)` → fast filtering
* `anomalies(sensor_id)` → anomaly lookup
* `alert_logs(alert_id)` → audit retrieval

---

## 4. Real-Time Design

* Implemented using **Socket.IO**
* On connection:

  * Operator joins `zone_<zone_id>`
  * Supervisor joins `all_zones`

### Event Flow

```text
Worker → Alert Created → DB Insert → Socket Emit → Client Update
```

### Key Properties

* No polling
* Zone-based isolation
* Near real-time (<3s) UI updates

---

## 5. What I Finished vs Cut

### ✅ Completed

* Ingest pipeline (async, durable)
* All anomaly rules (A, B, C)
* Alert lifecycle with strict transitions
* Audit logging (append-only)
* Escalation mechanism (exactly-once)
* Zone-based access control (data layer)
* Socket.IO real-time updates
* Basic frontend (dashboard + alerts)

---

### ❌ Not Fully Completed / Simplified

* In-memory queue (not distributed)
* Limited frontend polish and filtering
* No persistent job queue (e.g., Kafka/Redis)
* Basic error recovery (no retry queue yet)

---

## 6. Three Hardest Problems

### 1. Designing Async Ingestion Without Data Loss

Ensuring that ingestion API responds quickly while guaranteeing durability required separating write and processing layers. I ensured all readings are committed before response, with async workers handling downstream logic.

---

### 2. Rule B (Rate-of-Change) Correctness

Handling time-based ordering and ensuring correct comparison against previous readings required careful query design using timestamp filters.

---

### 3. Exactly-Once Escalation

Preventing duplicate escalations required:

* Query-level filtering (`NOT EXISTS`)
* Separate `escalation_log` table
* Idempotent worker behavior

---

## 7. Production Gap

If given more time, I would:

* Replace in-memory queue with **Kafka / Redis Streams**
* Move workers to **separate scalable services**
* Add **retry + dead-letter queue**
* Improve frontend UX and state management
* Add **observability (logs, metrics, tracing)**

---

## 8. Performance Considerations

* Ingest API writes are batched (single INSERT)
* History queries use indexed time-series access
* Workers process batches to reduce DB overhead
* Real-time updates avoid polling entirely

---

## 9. Access Control

* Enforced at **data layer (SQL filters)**, not just UI
* Operators restricted to their zones
* Supervisors have global access

---

## 10. Final Notes

This system prioritizes:

* Correctness of data flow
* Real-time responsiveness
* Clear separation between ingestion and processing

Trade-offs were made to favor reliability and clarity over UI polish within the time constraint.
