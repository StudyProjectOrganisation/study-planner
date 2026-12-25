import json
from ortools.sat.python import cp_model
from clustering import cluster_topics, TOPICS

MAX_BLOCK_MIN = 90
BREAK_MIN = 15
DEFAULT_MIN = 45

TOPIC_MIN = {
    "Eigenvalues and eigenvectors": 60,
    "Quantum states and eigenvalues": 60,
    "Linear regression": 45,
    "Linear regression and least squares": 45,
}


def split_long(items):
    out = []
    for it in items:
        total = TOPIC_MIN.get(it["topic"], DEFAULT_MIN)
        parts = -(-total // MAX_BLOCK_MIN)
        each = -(-total // parts)
        for p in range(parts):
            name = it["topic"] if parts == 1 else f"{it['topic']} (part {p + 1})"
            out.append({"topic": name, "course": it["course"], "minutes": each})
    return out


def pack_into_blocks(items):
    n = len(items)
    model = cp_model.CpModel()
    x = [[model.NewBoolVar(f"x{i}_{b}") for b in range(n)] for i in range(n)]
    used = [model.NewBoolVar(f"u{b}") for b in range(n)]
    for i in range(n):
        model.AddExactlyOne(x[i])
    for b in range(n):
        model.Add(
            sum(items[i]["minutes"] * x[i][b] for i in range(n))
            <= MAX_BLOCK_MIN * used[b]
        )
    model.Minimize(sum(used))

    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = 5
    status = solver.Solve(model)
    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return [[it] for it in items]

    blocks = []
    for b in range(n):
        block = [items[i] for i in range(n) if solver.Value(x[i][b])]
        if block:
            blocks.append(block)
    return blocks


if __name__ == "__main__":
    result = []
    for c in cluster_topics(TOPICS):
        blocks = pack_into_blocks(split_long(c["topics"]))
        print(f"\nCluster {c['cluster_id']} ({', '.join(c['courses'])})")
        out_blocks = []
        for n, block in enumerate(blocks, start=1):
            total = sum(it["minutes"] for it in block)
            print(f"  Block {n} - {total} min")
            for it in block:
                print(f"    - {it['topic']} [{it['course']}] {it['minutes']} min")
            if n < len(blocks):
                print(f"  (break {BREAK_MIN} min)")
            out_blocks.append({"block": n, "total_minutes": total, "topics": block})
        result.append({"cluster_id": c["cluster_id"], "blocks": out_blocks})

    with open("ai/blocks.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    print("\nResult ai/blocks.json mein save hua.")