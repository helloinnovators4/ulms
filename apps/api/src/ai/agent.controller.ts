import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, Sse, UseGuards } from "@nestjs/common";
import type { MessageEvent } from "@nestjs/common";
import type { Observable } from "rxjs";
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { AgentService } from "./agent.service";

@Controller("agent")
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class AgentController {
  constructor(private readonly agent: AgentService) {}

  @Get("status")
  status() { return this.agent.status(); }

  @Get("conversations")
  listConversations(@Query("limit") limit: unknown, @Query("productId") productId: unknown) {
    return this.agent.listConversations(limit, productId);
  }

  @Post("conversations")
  createConversation(@Body() body: unknown, @Req() request: AuthenticatedApiRequest) {
    return this.agent.createConversation(body, request.id);
  }

  @Get("conversations/:conversationId/messages")
  listMessages(@Param("conversationId") conversationId: string, @Query("limit") limit: unknown) {
    return this.agent.listMessages(conversationId, limit);
  }

  @Sse("conversations/:conversationId/events")
  streamMessages(@Param("conversationId") conversationId: string, @Query("after") after?: string): Observable<MessageEvent> {
    return this.agent.streamMessages(conversationId, after);
  }

  @Post("conversations/:conversationId/messages")
  submitMessage(@Param("conversationId") conversationId: string, @Body() body: unknown, @Req() request: AuthenticatedApiRequest) {
    return this.agent.submitMessage(conversationId, body, request.id);
  }

  @Post("conversations/:conversationId/messages/:messageId/cancel")
  cancelMessage(@Param("conversationId") conversationId: string, @Param("messageId") messageId: string) {
    return this.agent.cancelMessage(conversationId, messageId);
  }

  @Get("usage/mine")
  usage(@Query("limit") limit: unknown) { return this.agent.listMyUsage(limit); }

  @Get("approvals/mine")
  myApprovals() { return this.agent.listMyApprovals(); }

  @Get("approvals")
  approvals() { return this.agent.listApprovals(); }

  @Post("approvals/:approvalId/decision")
  decideApproval(@Param("approvalId") approvalId: string, @Body() body: unknown) {
    return this.agent.decideApproval(approvalId, body);
  }

  @Get("memory")
  memory() { return this.agent.getMemoryState(); }

  @Put("memory/preference")
  memoryPreference(@Body() body: unknown) { return this.agent.setMemoryPreference(body); }

  @Post("memory")
  saveMemory(@Body() body: unknown) { return this.agent.saveMemory(body); }

  @Delete("memory/:memoryId")
  deleteMemory(@Param("memoryId") memoryId: string) { return this.agent.deleteMemory(memoryId); }
}
