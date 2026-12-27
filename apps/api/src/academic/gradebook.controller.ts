import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from '../security/oidc-authentication.guard';
import { TenantContextGuard } from '../security/tenant-context.guard';
import { GradebookService } from './gradebook.service';
@Controller('academic/gradebook')
@UseGuards(OidcAuthenticationGuard,TenantContextGuard)
export class GradebookController {
 constructor(private readonly gradebook:GradebookService){}
 @Get('offerings/:courseOfferingId/enrollments')
 listEnrollments(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listEnrollments(id,req.id);}
 @Get('offerings/:courseOfferingId/student-identities')
 listEnrollmentStudentIdentities(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listEnrollmentStudentIdentities(id,req.id);}
 @Get('offerings/:courseOfferingId/assessments')
 listAssessments(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listAssessments(id,req.id);}
 @Post('offerings/:courseOfferingId/assessments')
 createAssessment(@Param('courseOfferingId') id:string,@Body() body:{name:unknown;description?:unknown;maxScore:unknown;weightPercentage:unknown;dueAt?:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.createAssessment(id,body,req.id);}
 @Post('offerings/:courseOfferingId/assessments/:assessmentId/open')
 openAssessment(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.openAssessment(id,assessmentId,req.id);}
 @Post('offerings/:courseOfferingId/assessments/:assessmentId/submit')
 submitAssessment(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.submitAssessment(id,assessmentId,req.id);}
 @Post('offerings/:courseOfferingId/assessments/:assessmentId/moderate')
 moderateAssessment(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Body() body:{decision:'APPROVE'|'REJECT';note?:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.moderateAssessment(id,assessmentId,body?.decision,body?.note,req.id);}
 @Post('offerings/:courseOfferingId/assessments/:assessmentId/reopen')
 reopenAssessment(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.reopenRejectedAssessment(id,assessmentId,req.id);}
 @Post('offerings/:courseOfferingId/assessments/:assessmentId/publish')
 publishAssessment(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.publishAssessment(id,assessmentId,req.id);}
 @Get('offerings/:courseOfferingId/grading-schemes')
 listGradingSchemes(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listGradingSchemes(id,req.id);}
 @Post('offerings/:courseOfferingId/grading-schemes')
 createGradingScheme(@Param('courseOfferingId') id:string,@Body() body:{name:unknown;bands:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.createGradingScheme(id,body,req.id);}
 @Post('offerings/:courseOfferingId/grading-schemes/:gradingSchemeId/activate')
 activateGradingScheme(@Param('courseOfferingId') id:string,@Param('gradingSchemeId') schemeId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.activateGradingScheme(id,schemeId,req.id);}
 @Post('offerings/:courseOfferingId/grading-schemes/:gradingSchemeId/retire')
 retireGradingScheme(@Param('courseOfferingId') id:string,@Param('gradingSchemeId') schemeId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.retireGradingScheme(id,schemeId,req.id);}
 @Post('offerings/:courseOfferingId/results/snapshots/:snapshotId/release')
 transitionCourseResultRelease(@Param('courseOfferingId') id:string,@Param('snapshotId') snapshotId:string,@Body() body:{decision:unknown;reason:unknown;idempotencyKey:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.transitionCourseResultRelease(id,snapshotId,body,req.id);}
 @Get('offerings/:courseOfferingId/results/released')
 getReleasedCourseResults(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.getReleasedCourseResults(id,req.id);}
 @Get('offerings/:courseOfferingId/results/release-history')
 listCourseResultReleaseHistory(@Param('courseOfferingId') id:string,@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.gradebook.listCourseResultReleaseHistory(id,req.id,cursor);}
 @Post('offerings/:courseOfferingId/results/snapshots')
 createCourseResultsSnapshot(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.createCourseResultsSnapshot(id,req.id);}
 @Get('offerings/:courseOfferingId/results/snapshots')
 listCourseResultsSnapshots(@Param('courseOfferingId') id:string,@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.gradebook.listCourseResultsSnapshots(id,req.id,cursor);}
 @Post('students/:studentResourceId/identity-links')
 createStudentIdentityLink(@Param('studentResourceId') id:string,@Body() body:{actorId:unknown;membershipId:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.createStudentIdentityLink(id,body,req.id);}
 @Post('students/:studentResourceId/identity-links/revoke')
 revokeStudentIdentityLink(@Param('studentResourceId') id:string,@Body() body:{actorId:unknown;membershipId:unknown;reason:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.revokeStudentIdentityLink(id,body,req.id);}
 @Get('me/released-result-history')
 listMyStudentReleasedResultHistory(@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.gradebook.listMyStudentReleasedResultHistory(req.id,cursor);}
 @Get('students/:studentResourceId/result-history')
 listStudentResultHistory(@Param('studentResourceId') id:string,@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.gradebook.listStudentResultHistory(id,req.id,cursor);}
 @Get('students/:studentResourceId/released-result-history')
 listStudentReleasedResultHistory(@Param('studentResourceId') id:string,@Query('cursor') cursor:unknown,@Req() req:AuthenticatedApiRequest){return this.gradebook.listStudentReleasedResultHistory(id,req.id,cursor);}
 @Get('offerings/:courseOfferingId/results')
 listCourseResults(@Param('courseOfferingId') id:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.calculateCourseResults(id,req.id);}
 @Get('offerings/:courseOfferingId/assessments/:assessmentId/entries')
 listEntries(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listEntries(id,assessmentId,req.id);}
 @Get('offerings/:courseOfferingId/assessments/:assessmentId/enrollments/:enrollmentId/score-history')
 listScoreHistory(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Param('enrollmentId') enrollmentId:string,@Req() req:AuthenticatedApiRequest){return this.gradebook.listScoreHistory(id,assessmentId,enrollmentId,req.id);}
 @Put('offerings/:courseOfferingId/assessments/:assessmentId/enrollments/:enrollmentId/score')
 saveDraftScore(@Param('courseOfferingId') id:string,@Param('assessmentId') assessmentId:string,@Param('enrollmentId') enrollmentId:string,@Body() body:{score:unknown},@Req() req:AuthenticatedApiRequest){return this.gradebook.recordDraftScore(id,assessmentId,enrollmentId,body?.score,req.id);}
}
