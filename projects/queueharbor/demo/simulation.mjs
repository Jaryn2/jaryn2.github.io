// Discrete simulation. All scheduling uses integer ticks, with no network or storage.
export class Simulation {
  constructor() {
    this.tick = 0;
    this.jobs = [];
    this.workers = ["North", "South"];
    for (const [kind, value, priority] of [
      ["square", 8, 3],
      ["sum", 21, 1],
      ["retry", 12, 4],
      ["square", 25, 6],
      ["sum", 10, 2],
    ])
      this.submit({ kind, value, priority });
    this.advance();
    this.advance();
    this.advance();
  }
  submit({ kind, value, priority }) {
    const id = this.jobs.length + 1;
    this.jobs.unshift({
      id,
      kind,
      value,
      priority,
      state: "waiting",
      worker: null,
      attempt: 0,
      available: this.tick,
    });
    return { id };
  }
  advance() {
    this.tick++;
    for (const job of this.jobs) {
      if (job.state !== "running" || job.finish > this.tick) continue;
      if (job.kind === "retry" && job.attempt === 1) {
        job.state = "waiting";
        job.available = this.tick + 1;
        job.worker = null;
      } else {
        job.state = "done";
        job.result =
          job.kind === "square"
            ? job.value ** 2
            : (job.value * (job.value + 1)) / 2;
      }
    }
    const waiting = this.jobs
      .filter((j) => j.state === "waiting" && j.available <= this.tick)
      .sort((a, b) => b.priority - a.priority || a.id - b.id);
    for (const worker of this.workers) {
      if (
        !waiting.length ||
        this.jobs.some((j) => j.worker === worker && j.state === "running")
      )
        continue;
      const job = waiting.shift();
      job.attempt++;
      Object.assign(job, { worker, state: "running", finish: this.tick + 2 });
    }
  }
  state() {
    const counts = {};
    for (const job of this.jobs)
      counts[job.state] = (counts[job.state] || 0) + 1;
    return { jobs: this.jobs.slice(0, 50), counts, workers: this.workers };
  }
}
