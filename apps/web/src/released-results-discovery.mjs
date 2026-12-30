const VALID_SORTS = new Set(["newest", "oldest"]);
export function discoverReleasedSnapshots(snapshots = [], query = "", sort = "newest") {
  if (!Array.isArray(snapshots)) throw new TypeError("Released snapshots must be an array.");
  const normalized = typeof query === "string" ? query.trim().toLocaleLowerCase() : "";
  const filtered = snapshots.filter(snapshot => [snapshot.courseOfferingId, snapshot.snapshotId, snapshot.gradingScheme?.name ?? "", ...snapshot.items.map(item => item.grade ?? "")].join(" ").toLocaleLowerCase().includes(normalized));
  const direction = VALID_SORTS.has(sort) ? sort : "newest";
  return filtered.map((snapshot,index)=>({snapshot,index})).sort((a,b)=>{
    const left=Date.parse(a.snapshot.release.releasedAt),right=Date.parse(b.snapshot.release.releasedAt);
    return (direction==="newest"?right-left:left-right)||a.index-b.index;
  }).map(entry=>entry.snapshot);
}
