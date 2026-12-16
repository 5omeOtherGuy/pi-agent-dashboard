import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { test } from "node:test";
import { checkLog, scaffoldLog } from "../src/brief.ts";

for (const runDir of ["/tmp/run", "/tmp/" + "nested/".repeat(30) + "run"]) {
	test(`log entries determine handoff status with path length ${runDir.length}`, (t) => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pi-orch-brief-"));
		t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
		const file = path.join(dir, "log.md");
		scaffoldLog(file, { id: "w_demo", profile: "demo", runDir });
		assert.equal(checkLog(file).log, "empty");

		const template = fs.readFileSync(file, "utf8");
		fs.writeFileSync(file, template.replace("_pending_", "Ran tests."));
		assert.equal(checkLog(file).log, "unfilled");

		const sufficient = template
			.replace("_pending_", "Ran the parser tests with the original input file.")
			.replace("_pending_", "The fixture was missing the final line break.")
			.replace("_pending_", "Kept the original file to cover this edge case.");
		fs.writeFileSync(file, sufficient);
		assert.equal(checkLog(file).log, "ok");

		const completed = sufficient
			.replace("_pending_", "Added a separate fixture with a trailing line break.")
			.replace("_pending_", "Both inputs should yield the same list of records.");
		fs.writeFileSync(file, completed);
		assert.equal(checkLog(file).log, "ok");
	});
}
