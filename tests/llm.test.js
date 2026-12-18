import { test } from "node:test";
import assert from "node:assert/strict";
import { rateLimit } from "../lib/llm.js";

const res = (headers) => new Response(null, { status: 429, headers });

test("rateLimit reads the reset time and spots a free model's daily limit", () => {
	const tonight = Date.now() + 5 * 3600_000;
	const minute = Date.now() + 30_000;
	assert.deepEqual(
		rateLimit(res({ "x-ratelimit-reset": String(tonight) }), "a/b:free"),
		{ until: tonight, daily: true },
	);
	assert.deepEqual(
		rateLimit(res({ "x-ratelimit-reset": String(minute) }), "a/b:free"),
		{ until: minute, daily: false },
	);
	assert.equal(
		rateLimit(res({ "x-ratelimit-reset": String(tonight) }), "a/b").daily,
		false,
	);
	const { until } = rateLimit(res({ "retry-after": "10" }), "a/b");
	assert.ok(Math.abs(until - Date.now() - 10_000) < 1000);
});
