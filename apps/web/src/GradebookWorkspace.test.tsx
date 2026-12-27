// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { GradebookWorkspace } from './GradebookWorkspace';
const offeringId='123e4567-e89b-42d3-a456-426614174000';
const assessmentId='123e4567-e89b-42d3-a456-426614174001';
const enrollmentId='123e4567-e89b-42d3-a456-426614174002';
const snapshot={snapshotId:'123e4567-e89b-42d3-a456-426614174003',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:{gradingSchemeId:assessmentId,version:4,name:'Faculty scale',bands:[{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'A',minimumPercentage:85,gradePoint:4}]},items:[{enrollmentId,weightedPercentage:91,grade:'A',gradePoint:4}],createdBy:'lecturer-1',createdAt:'2026-11-30T00:00:00.000Z',sourceHash:'a'.repeat(64)};
const assessment={assessmentId,courseOfferingId:offeringId,name:'Final examination',maxScore:100,weightPercentage:100,status:'OPEN',createdAt:'2026-11-30T00:00:00.000Z',updatedAt:'2026-11-30T00:00:00.000Z'};
describe('GradebookWorkspace',()=>{
 const fetchMock=vi.fn();
 beforeEach(()=>{fetchMock.mockReset();vi.stubGlobal('fetch',fetchMock);});
 afterEach(()=>{cleanup();vi.unstubAllGlobals();});
 it('requires a verified OIDC session before loading academic data',()=>{
  render(<GradebookWorkspace/>);
  expect(screen.getByText(/sign in with the institution identity provider/i)).toBeTruthy();
  expect(fetchMock).not.toHaveBeenCalled();
 });
 it('loads assessments using the bearer token and verified tenant selector',async()=>{
  fetchMock.mockResolvedValue({ok:true,status:200,json:async()=>({items:[assessment],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  expect(await screen.findByText('Final examination')).toBeTruthy();
  expect(screen.getByRole('table', { name: 'Course assessments and workflow status' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Workflow status' })).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith(`/api/academic/gradebook/offerings/${offeringId}/assessments`,expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('loads the active roster using the same verified tenant and course offering',async()=>{
  fetchMock.mockResolvedValue({ok:true,status:200,json:async()=>({items:[{enrollmentId}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load roster/i}));
  expect(await screen.findByText(enrollmentId)).toBeTruthy();
  expect(screen.getByRole('table', { name: 'Active course enrolments' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Verified student identity' })).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/enrollments',expect.objectContaining({headers:expect.objectContaining({'X-Tenant-ID':'tenant-a'})}));
 });
 it('creates an assessment and keeps it explicitly in draft state',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:201,json:async()=>({...assessment,status:'DRAFT'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{...assessment,status:'DRAFT'}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.change(screen.getByLabelText(/assessment name/i),{target:{value:'Final examination'}});
  fireEvent.click(screen.getByRole('button',{name:/save assessment draft/i}));
  expect(await screen.findByText(/saved as DRAFT/i)).toBeTruthy();
 });
 it('saves a draft score through the verified enrolment-specific route',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[assessment],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId}],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({assessmentId,enrollmentId,score:88,status:'DRAFT'})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  fireEvent.click(await screen.findByRole('button',{name:/enter draft score/i}));
  fireEvent.click(screen.getByRole('button',{name:/load roster/i}));
  fireEvent.click(await screen.findByRole('button',{name:/select for draft score/i}));
  fireEvent.change(screen.getByLabelText(/^score$/i),{target:{value:'88'}});
  fireEvent.click(screen.getByRole('button',{name:/save draft score/i}));
  expect(await screen.findByText(/draft score saved and audited/i)).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith(`/api/academic/gradebook/offerings/${offeringId}/assessments/${assessmentId}/enrollments/${enrollmentId}/score`,expect.objectContaining({method:'PUT',body:JSON.stringify({score:88})}));
 });

 it('loads validated immutable score history for the selected active enrolment',async()=>{
  const historyId='123e4567-e89b-42d3-a456-426614174099';
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[assessment],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId}],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({assessmentId,enrollmentId,score:88,status:'DRAFT'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{
    historyId,assessmentId,courseOfferingId:offeringId,enrollmentId,revision:1,
    previousScore:null,score:88,actorId:'lecturer-1',occurredAt:'2026-12-27T10:00:00.000Z'
   }],limit:100})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  fireEvent.click(await screen.findByRole('button',{name:/enter draft score/i}));
  fireEvent.click(screen.getByRole('button',{name:/load roster/i}));
  fireEvent.click(await screen.findByRole('button',{name:/select for draft score/i}));
  fireEvent.change(screen.getByLabelText(/^score$/i),{target:{value:'88'}});
  fireEvent.click(screen.getByRole('button',{name:/save draft score/i}));
  expect(await screen.findByText(/draft score saved and audited/i)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/view score history/i}));
  expect(await screen.findByText(/Revision 1/i)).toBeTruthy();
  expect(screen.getByText(/Initial score → 88/i)).toBeTruthy();
  expect(screen.getByText(/Recorded by lecturer-1/i)).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith(
   '/api/academic/gradebook/offerings/'+offeringId+'/assessments/'+assessmentId+'/enrollments/'+enrollmentId+'/score-history',
   expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})})
  );
 });
 it('submits an assessment for moderation through the guarded workflow endpoint',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[assessment],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({assessmentId,status:'SUBMITTED'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{...assessment,status:'SUBMITTED'}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  fireEvent.click(await screen.findByRole('button',{name:/submit for moderation/i}));
  expect(await screen.findByText(/submitted for independent moderation/i)).toBeTruthy();
  expect(fetchMock).toHaveBeenNthCalledWith(2,'/api/academic/gradebook/offerings/'+offeringId+'/assessments/'+assessmentId+'/submit',expect.objectContaining({method:'POST'}));
 });
 it('requires an independent moderation decision and sends the rejection reason',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{...assessment,status:'SUBMITTED'}],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({assessment:{assessmentId,status:'SUBMITTED'},items:[],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({assessmentId,status:'REJECTED'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{...assessment,status:'REJECTED'}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  fireEvent.click(await screen.findByRole('button',{name:/review results/i}));
  await screen.findByText(/Loaded 0 result entry record/i);
  fireEvent.change(screen.getByLabelText(/moderation note/i),{target:{value:'Correct the rubric'}});
  fireEvent.click(screen.getByRole('button',{name:/reject with reason/i}));
  expect(await screen.findByText(/assessment rejected with the moderation reason/i)).toBeTruthy();
  expect(fetchMock).toHaveBeenNthCalledWith(3,'/api/academic/gradebook/offerings/'+offeringId+'/assessments/'+assessmentId+'/moderate',expect.objectContaining({body:JSON.stringify({decision:'REJECT',note:'Correct the rubric'})}));
 });
 it('does not expose assessment details after a tenant authorization denial',async()=>{
  fetchMock.mockResolvedValue({ok:false,status:403,json:async()=>({message:'denied'})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load assessments/i}));
  expect((await screen.findByRole('alert')).textContent).toContain('Access denied. Verify tenant membership and the academic gradebook permission.');
  expect(screen.queryByText('Final examination')).toBeNull();
 });
 it('calculates and displays weighted course results through the tenant-scoped API',async()=>{
  fetchMock.mockResolvedValue({ok:true,status:200,json:async()=>({courseOfferingId:offeringId,assessmentCount:2,items:[{enrollmentId,weightedPercentage:87.25}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/calculate weighted course results/i}));
  expect(await screen.findByText('87.25%')).toBeTruthy();
  expect(screen.getByRole('table', { name: 'Weighted course results' })).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/results',expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('does not display course results after an authorization denial',async()=>{
  fetchMock.mockResolvedValue({ok:false,status:403,json:async()=>({message:'denied'})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/calculate weighted course results/i}));
  expect((await screen.findByRole('alert')).textContent).toContain('Access denied. Verify tenant membership and the academic gradebook permission.');
  expect(screen.queryByRole('heading',{name:/weighted course results/i})).toBeNull();
 });

 it('clears previously loaded results when the tenant context changes',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({courseOfferingId:offeringId,assessmentCount:1,items:[{enrollmentId,weightedPercentage:91}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenantInput=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenantInput,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/calculate weighted course results/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  fireEvent.change(tenantInput,{target:{value:'tenant-b'}});
  expect(screen.queryByRole('heading',{name:/weighted course results/i})).toBeNull();
 });

 it('loads versioned grading schemes using the authenticated tenant context',async()=>{
  fetchMock.mockResolvedValue({ok:true,status:200,json:async()=>({items:[{gradingSchemeId:assessmentId,courseOfferingId:offeringId,version:1,name:'Institutional scale',bands:[{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'A',minimumPercentage:80,gradePoint:4}],status:'DRAFT',createdAt:'2026-11-30T00:00:00.000Z',updatedAt:'2026-11-30T00:00:00.000Z'}],limit:100})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load grading schemes/i}));
  expect(await screen.findByText('Institutional scale')).toBeTruthy();
 });
 it('creates a validated grading-scheme draft and reloads the immutable version list',async()=>{
  const created={gradingSchemeId:assessmentId,courseOfferingId:offeringId,version:1,name:'Institutional scale',bands:[{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'A',minimumPercentage:80,gradePoint:4}],status:'DRAFT',createdAt:'2026-11-30T00:00:00.000Z',updatedAt:'2026-11-30T00:00:00.000Z'};
  fetchMock.mockResolvedValueOnce({ok:true,status:201,json:async()=>created}).mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[created],limit:100})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.change(screen.getByLabelText(/grading-scheme name/i),{target:{value:'Institutional scale'}});
  fireEvent.click(screen.getByRole('button',{name:/save grading-scheme draft/i}));
  expect(await screen.findByText(/immutable DRAFT/i)).toBeTruthy();
  expect(fetchMock).toHaveBeenNthCalledWith(1,'/api/academic/gradebook/offerings/'+offeringId+'/grading-schemes',expect.objectContaining({method:'POST',headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });

 it('displays the grade and grade point from the active scheme version',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({courseOfferingId:offeringId,assessmentCount:2,gradingScheme:{gradingSchemeId:assessmentId,version:3,name:'Faculty scale'},items:[{enrollmentId,weightedPercentage:91,grade:'A',gradePoint:4}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/calculate weighted course results/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  expect(screen.getAllByRole('status')[0].textContent).toContain('Mapped using Faculty scale version 3');
  expect(screen.getByText('A')).toBeTruthy();
  expect(screen.getAllByText('4').length).toBeGreaterThan(0);
 });

 it('creates an immutable result snapshot with tenant context and shows its integrity hash',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:201,json:async()=>snapshot});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/create immutable result snapshot/i}));
  expect(await screen.findByText(/immutable result snapshot .* created with source integrity hash/i)).toBeTruthy();
  expect(document.body.textContent).toContain('a'.repeat(64));
  expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/results/snapshots',expect.objectContaining({method:'POST',headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('loads integrity-verified result snapshot history',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  expect(document.body.textContent).toContain('Faculty scale');
 });

 it('loads additional course result snapshot pages using the cursor and appends without duplicates',async()=>{
  const second={...snapshot,snapshotId:'123e4567-e89b-42d3-a456-426614174030',createdAt:'2026-11-29T00:00:00.000Z'};
  const firstPage={items:[snapshot],limit:50,hasMore:true,nextCursor:snapshot.snapshotId};
  const secondPage={items:[second],limit:50,hasMore:false,nextCursor:null};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>firstPage}).mockResolvedValueOnce({ok:true,status:200,json:async()=>secondPage});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load more result snapshots/i}));
  expect(await screen.findAllByText('Snapshot '+second.snapshotId).then(elements=>elements[0])).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/results/snapshots?cursor='+snapshot.snapshotId,expect.objectContaining({headers:expect.objectContaining({'X-Tenant-ID':'tenant-a'})}));
  expect(screen.queryByRole('button',{name:/load more result snapshots/i})).toBeNull();
 });
 it('loads student identity projections only through the separate permission-controlled route',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId,student:{displayName:'Ada Lovelace',studentNumber:'STU-001'}}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load student identities/i}));
  expect(await screen.findByText(/Ada Lovelace/)).toBeTruthy();
  expect(document.body.textContent).toContain('STU-001');
  expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/student-identities',expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('joins authorized student identity labels to weighted results without changing result identifiers',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId,student:{displayName:'Ada Lovelace',studentNumber:'STU-001'}}],limit:200})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({courseOfferingId:offeringId,assessmentCount:1,items:[{enrollmentId,weightedPercentage:91}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load student identities/i}));
  expect(await screen.findByText(/Ada Lovelace/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/calculate weighted course results/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  expect(screen.getAllByText('STU-001').length).toBeGreaterThan(0);
  expect(fetchMock).toHaveBeenNthCalledWith(2,'/api/academic/gradebook/offerings/'+offeringId+'/results',expect.anything());
 });
 it('clears student identity projections when the tenant changes',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId,student:{displayName:'Ada Lovelace'}}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenantInput=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenantInput,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load student identities/i}));
  expect(await screen.findByText('Ada Lovelace')).toBeTruthy();
  fireEvent.change(tenantInput,{target:{value:'tenant-b'}});
  expect(screen.queryByText(/Ada Lovelace/)).toBeNull();
 });
 it('does not expose unverified identity fields from a malformed projection',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{enrollmentId,student:{displayName:'Ada Lovelace',studentNumber:{secret:'x'}}}],limit:200})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load student identities/i}));
  expect((await screen.findByRole('alert')).textContent).toContain('The student identity API returned an invalid roster projection.');
  expect(screen.queryByText('Ada Lovelace')).toBeNull();
 });

 it('loads separately authorized student academic history with bearer and tenant context',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174020';
  const history={items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174021',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,
   gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],createdAt:'2026-11-30T08:00:00.000Z',sourceHash:'b'.repeat(64)}],limit:100,hasMore:false,nextCursor:null};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>history});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load student academic history/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  expect(screen.getByText('Course offering: '+offeringId)).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/students/'+studentId+'/result-history',expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('loads only currently released student results and follows the released-history cursor',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174040';
  const firstCursor='123e4567-e89b-42d3-a456-426614174041';
  const makeSnapshot=(snapshotId:string,weight:number,releaseEventId:string)=>({
   snapshotId,courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,
   items:[{enrollmentId,weightedPercentage:weight}],createdAt:'2026-11-30T08:00:00.000Z',
   sourceHash:'a'.repeat(64),release:{releaseEventId,releaseVersion:1,releasedAt:'2026-11-30T09:00:00.000Z'},
  });
  const first={items:[makeSnapshot(firstCursor,91,'123e4567-e89b-42d3-a456-426614174042')],limit:100,hasMore:true,nextCursor:firstCursor};
  const second={items:[makeSnapshot('123e4567-e89b-42d3-a456-426614174043',88,'123e4567-e89b-42d3-a456-426614174044')],limit:100,hasMore:false,nextCursor:null};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>first}).mockResolvedValueOnce({ok:true,status:200,json:async()=>second});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load currently released results/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  expect(screen.getByText(/release version 1/i)).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load more released results/i}));
  expect(await screen.findByText('88.00%')).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/academic/gradebook/students/'+studentId+'/released-result-history?cursor='+firstCursor,
   expect.objectContaining({headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'})}));
 });
 it('loads additional academic-history pages with the opaque cursor and appends without duplicates',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174030';
  const first={items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174031',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],createdAt:'2026-11-30T08:00:00.000Z',sourceHash:'e'.repeat(64)}],limit:100,hasMore:true,nextCursor:'123e4567-e89b-42d3-a456-426614174032'};
  const second={items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174033',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:88}],createdAt:'2026-11-29T08:00:00.000Z',sourceHash:'f'.repeat(64)}],limit:100,hasMore:false,nextCursor:null};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>first}).mockResolvedValueOnce({ok:true,status:200,json:async()=>second});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load student academic history/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load more academic history/i}));
  expect(await screen.findByText('88.00%')).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/academic/gradebook/students/'+studentId+'/result-history?cursor='+first.nextCursor,expect.objectContaining({headers:expect.objectContaining({'X-Tenant-ID':'tenant-a'})}));
  expect(screen.queryByRole('button',{name:/load more academic history/i})).toBeNull();
 });
 it('rejects history responses that contain internal student-resource IDs or peer rows',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174022';
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174023',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,
   gradingScheme:null,items:[{enrollmentId,weightedPercentage:91,studentResourceId:studentId}],createdAt:'2026-11-30T08:00:00.000Z',sourceHash:'c'.repeat(64)}],limit:100,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load student academic history/i}));
  expect((await screen.findByRole('alert')).textContent).toContain('The student academic-history API returned an invalid response.');
  expect(screen.queryByText('91.00%')).toBeNull();
 });
 it('clears loaded student history when tenant context changes',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174024';
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174025',courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,
   gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],createdAt:'2026-11-30T08:00:00.000Z',sourceHash:'d'.repeat(64)}],limit:100,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenant=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenant,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load student academic history/i}));
  expect(await screen.findByText('91.00%')).toBeTruthy();
  fireEvent.change(tenant,{target:{value:'tenant-b'}});
  expect(screen.queryByText('91.00%')).toBeNull();
 });

 it('does not repopulate released student results after the tenant scope changes during a request',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174050';
  let resolveResponse:(value:{ok:boolean;status:number;json:()=>Promise<unknown>})=>void=()=>undefined;
  fetchMock.mockImplementationOnce(()=>new Promise(resolve=>{resolveResponse=resolve;}));
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenant=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenant,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/student resource identifier/i),{target:{value:studentId}});
  fireEvent.click(screen.getByRole('button',{name:/load currently released results/i}));
  fireEvent.change(tenant,{target:{value:'tenant-b'}});
  await act(async()=>{
   resolveResponse({ok:true,status:200,json:async()=>({items:[{snapshotId:'123e4567-e89b-42d3-a456-426614174051',courseOfferingId:offeringId,
    assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],
    createdAt:'2026-11-30T08:00:00.000Z',sourceHash:'a'.repeat(64),
    release:{releaseEventId:'123e4567-e89b-42d3-a456-426614174052',releaseVersion:1,releasedAt:'2026-11-30T09:00:00.000Z'}}],
    limit:100,hasMore:false,nextCursor:null})});
   await Promise.resolve();
  });
  expect(screen.queryByText('91.00%')).toBeNull();
 });
 it('loads the institutional release state and validates bounded release history',async()=>{
  const event={releaseEventId:'123e4567-e89b-42d3-a456-426614174030',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Approved by academic registrar',occurredAt:'2026-11-30T09:00:00.000Z',integrityHash:'b'.repeat(64)};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[event],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load release history/i}));
  expect(await screen.findByText(/Reason: Approved by academic registrar/)).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/results/release-history',expect.objectContaining({
   headers:expect.objectContaining({Authorization:'Bearer verified-token','X-Tenant-ID':'tenant-a'}),
  }));
 });

 it('records an explicit release decision and refreshes the authoritative state and event history',async()=>{
  const event={releaseEventId:'123e4567-e89b-42d3-a456-426614174031',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Approved by academic registrar',occurredAt:'2026-11-30T10:00:00.000Z',integrityHash:'c'.repeat(64)};
  const released={status:'RELEASED',courseOfferingId:offeringId,releaseEventId:event.releaseEventId,
   releaseVersion:1,releasedAt:event.occurredAt,releasedBy:event.actorId,snapshot};
  vi.stubGlobal('crypto',{randomUUID:()=> '123e4567-e89b-42d3-a456-426614174032'});
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>event})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>released})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[event],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Approved by academic registrar'}});
  fireEvent.click(screen.getByRole('button',{name:/release this snapshot/i}));
  expect(await screen.findByText('RELEASED')).toBeTruthy();
  expect(await screen.findByRole('button',{name:/revoke current release/i})).toBeTruthy();
  const transitionCall=fetchMock.mock.calls.find(call=>String(call[0]).endsWith('/results/snapshots/'+snapshot.snapshotId+'/release'));
  expect(transitionCall).toBeTruthy();
  expect(JSON.parse(transitionCall?.[1]?.body as string)).toMatchObject({
   decision:'RELEASE',reason:'Approved by academic registrar',idempotencyKey:'123e4567-e89b-42d3-a456-426614174032',
  });
 });

 it('does not optimistically release a snapshot when the API denies the decision',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})})
   .mockResolvedValueOnce({ok:false,status:403,json:async()=>({message:'Independent approval is required.'})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Approved by academic registrar'}});
  fireEvent.click(screen.getByRole('button',{name:/release this snapshot/i}));
  expect((await screen.findByRole('alert')).textContent).toContain('Access denied. Verify tenant membership and the academic gradebook permission.');
  expect(screen.queryByRole('button',{name:/revoke current release/i})).toBeNull();
  expect(screen.getByText('NOT_RELEASED')).toBeTruthy();
 });

 it('supports authorized supersession and revocation as separate audited release decisions',async()=>{
  const replacement={...snapshot,snapshotId:'123e4567-e89b-42d3-a456-426614174040',sourceHash:'d'.repeat(64),createdBy:'lecturer-2'};
  const first={releaseEventId:'123e4567-e89b-42d3-a456-426614174041',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Initial result release',occurredAt:'2026-11-30T09:00:00.000Z',integrityHash:'a'.repeat(64)};
  const second={releaseEventId:'123e4567-e89b-42d3-a456-426614174042',courseOfferingId:offeringId,snapshotId:replacement.snapshotId,
   sourceHash:replacement.sourceHash,eventType:'SUPERSEDE',previousReleaseEventId:first.releaseEventId,
   actorId:'registrar-2',membershipId:'membership-2',reason:'Corrected results approved',
   occurredAt:'2026-11-30T10:00:00.000Z',integrityHash:'b'.repeat(64)};
  const third={releaseEventId:'123e4567-e89b-42d3-a456-426614174043',courseOfferingId:offeringId,snapshotId:replacement.snapshotId,
   sourceHash:replacement.sourceHash,eventType:'REVOKE',previousReleaseEventId:second.releaseEventId,
   actorId:'registrar-2',membershipId:'membership-2',reason:'Release withdrawn after review',
   occurredAt:'2026-11-30T11:00:00.000Z',integrityHash:'c'.repeat(64)};
  const currentOne={status:'RELEASED',courseOfferingId:offeringId,releaseEventId:first.releaseEventId,releaseVersion:1,releasedAt:first.occurredAt,releasedBy:first.actorId,snapshot};
  const currentTwo={status:'RELEASED',courseOfferingId:offeringId,releaseEventId:second.releaseEventId,releaseVersion:2,releasedAt:second.occurredAt,releasedBy:second.actorId,snapshot:replacement};
  const revoked={status:'REVOKED',courseOfferingId:offeringId,releaseEventId:third.releaseEventId,snapshot:null};
  vi.stubGlobal('crypto',{randomUUID:()=> '123e4567-e89b-42d3-a456-426614174044'});
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot,replacement],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>currentOne})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>second})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>currentTwo})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[second,first],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>third})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>revoked})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[third,second,first],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+replacement.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText(/Release version 1/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Corrected results approved'}});
  fireEvent.click(screen.getByRole('button',{name:/supersede current release with this snapshot/i}));
  expect(await screen.findByText(/Release version 2/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Release withdrawn after review'}});
  fireEvent.click(screen.getByRole('button',{name:/revoke current release/i}));
  expect(await screen.findByText('REVOKED')).toBeTruthy();
  expect(screen.getByText(/latest institutional decision revoked/i)).toBeTruthy();
 });

 it('continues release-event history with the opaque cursor and appends without duplicates',async()=>{
  const first={releaseEventId:'123e4567-e89b-42d3-a456-426614174050',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Approved by academic registrar',occurredAt:'2026-11-30T09:00:00.000Z',integrityHash:'e'.repeat(64)};
  const second={...first,releaseEventId:'123e4567-e89b-42d3-a456-426614174051',eventType:'REVOKE',previousReleaseEventId:first.releaseEventId,
   occurredAt:'2026-11-30T10:00:00.000Z',integrityHash:'f'.repeat(64)};
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[second],limit:50,hasMore:true,nextCursor:second.releaseEventId})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[first],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load release history/i}));
  expect(await screen.findByText(new RegExp(second.releaseEventId))).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load more release history/i}));
  expect(await screen.findByText(new RegExp(first.releaseEventId))).toBeTruthy();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/academic/gradebook/offerings/'+offeringId+'/results/release-history?cursor='+second.releaseEventId,
   expect.objectContaining({headers:expect.objectContaining({'X-Tenant-ID':'tenant-a'})}));
 });

 it('reports a committed decision accurately when the subsequent state refresh fails',async()=>{
  const event={releaseEventId:'123e4567-e89b-42d3-a456-426614174060',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Approved by academic registrar',occurredAt:'2026-11-30T12:00:00.000Z',integrityHash:'9'.repeat(64)};
  vi.stubGlobal('crypto',{randomUUID:()=> '123e4567-e89b-42d3-a456-426614174061'});
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>event})
   .mockResolvedValueOnce({ok:false,status:503,json:async()=>({message:'Temporary refresh outage'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[event],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Approved by academic registrar'}});
  fireEvent.click(screen.getByRole('button',{name:/release this snapshot/i}));
  expect((await screen.findByRole('alert')).textContent).toContain(
   'The institutional decision was committed, but refreshing its current state and history failed: The academic operation is unavailable because authorization or audit evidence could not be verified. Reload release state and history.');
  expect(screen.getByText(new RegExp(event.releaseEventId))).toBeTruthy();
  expect(screen.queryByText('NOT_RELEASED')).toBeNull();
 });

 it('clears loaded release state and history when the tenant context changes',async()=>{
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenant=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenant,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.change(tenant,{target:{value:'tenant-b'}});
  expect(screen.queryByText('NOT_RELEASED')).toBeNull();
 });

 it('reuses the same idempotency key when an institutional release request is retried after a transport failure',async()=>{
  const event={releaseEventId:'123e4567-e89b-42d3-a456-426614174070',courseOfferingId:offeringId,snapshotId:snapshot.snapshotId,
   sourceHash:snapshot.sourceHash,eventType:'RELEASE',actorId:'registrar-1',membershipId:'membership-1',
   reason:'Approved by academic registrar',occurredAt:'2026-11-30T12:30:00.000Z',integrityHash:'8'.repeat(64)};
  const released={status:'RELEASED',courseOfferingId:offeringId,releaseEventId:event.releaseEventId,
   releaseVersion:1,releasedAt:event.occurredAt,releasedBy:event.actorId,snapshot};
  const randomUUID=vi.fn().mockReturnValueOnce('123e4567-e89b-42d3-a456-426614174071')
   .mockReturnValueOnce('123e4567-e89b-42d3-a456-426614174072');
  vi.stubGlobal('crypto',{randomUUID});
  fetchMock.mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[snapshot],limit:50,hasMore:false,nextCursor:null})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})})
   .mockResolvedValueOnce({ok:false,status:503,json:async()=>({message:'Temporary network interruption'})})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>event})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>released})
   .mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[event],limit:50,hasMore:false,nextCursor:null})});
  render(<GradebookWorkspace accessToken="verified-token"/>);
  fireEvent.change(screen.getByLabelText(/tenant identifier/i),{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load snapshot history/i}));
  expect(await screen.findAllByText('Snapshot '+snapshot.snapshotId).then(elements=>elements[0])).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  expect(await screen.findByText('NOT_RELEASED')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/institutional decision reason/i),{target:{value:'Approved by academic registrar'}});
  fireEvent.click(screen.getByRole('button',{name:/release this snapshot/i}));
  expect((await screen.findByRole('alert')).textContent).toContain(
   'The academic operation is unavailable because authorization or audit evidence could not be verified.');
  fireEvent.click(screen.getByRole('button',{name:/release this snapshot/i}));
  expect(await screen.findByText('RELEASED')).toBeTruthy();
  const transitionCalls=fetchMock.mock.calls.filter(call=>String(call[0]).endsWith('/results/snapshots/'+snapshot.snapshotId+'/release'));
  expect(transitionCalls).toHaveLength(2);
  const keys=transitionCalls.map(call=>JSON.parse(call[1].body as string).idempotencyKey);
  expect(keys).toEqual(['123e4567-e89b-42d3-a456-426614174071','123e4567-e89b-42d3-a456-426614174071']);
  expect(randomUUID).toHaveBeenCalledTimes(1);
 });

 it('does not repopulate institutional release state after the tenant scope changes during a request',async()=>{
  let resolveResponse:(value:{ok:boolean;status:number;json:()=>Promise<unknown>})=>void=()=>undefined;
  fetchMock.mockImplementationOnce(()=>new Promise(resolve=>{resolveResponse=resolve;}));
  render(<GradebookWorkspace accessToken="verified-token"/>);
  const tenant=screen.getByLabelText(/tenant identifier/i);
  fireEvent.change(tenant,{target:{value:'tenant-a'}});
  fireEvent.change(screen.getByLabelText(/course-offering identifier/i),{target:{value:offeringId}});
  fireEvent.click(screen.getByRole('button',{name:/load current release/i}));
  fireEvent.change(tenant,{target:{value:'tenant-b'}});
  await act(async()=>{
   resolveResponse({ok:true,status:200,json:async()=>({status:'NOT_RELEASED',courseOfferingId:offeringId,releaseEventId:null,snapshot:null})});
   await Promise.resolve();
  });
  expect(screen.queryByText('NOT_RELEASED')).toBeNull();
 });

});
