"""Persist the latest verified development step."""
import json, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
names="preflight lighting character angles expression motion environment camera performance integrated".split()
n=int(sys.argv[1])
p=root/"progress.json"
data=json.loads(p.read_text(encoding="utf8")) if p.exists() else {"completed":[],"failedTests":[],"outputs":[]}
data.update(currentPhase="2."+str(n),pending=names[n+1:],currentCommit=subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip(),
            nextAction=names[n+1] if n<9 else "Review",implementation=sys.argv[2],lastSuccessfulBenchmark=sys.argv[3] if len(sys.argv)>3 else "v1.1-rtx3060 (F325)")
if n:
    data["outputs"]=sorted(set(data["outputs"]+["versions/v2.%d-%s"%(n,names[n])]))
data["completed"]=names[:n+1]
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
for file in ["PROGRESS","DECISIONS","CHANGELOG_V2","TEST_MATRIX"]:
    with (root/"docs"/(file+".md")).open("a",encoding="utf8") as f:
        f.write("\n- 2.%d %s · %s\n"%(n,names[n],sys.argv[2]))
