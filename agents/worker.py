import asyncio
import json
import os
import time
from dataclasses import dataclass, asdict
from enum import Enum
from typing import Optional, Dict, Any
import httpx
from dotenv import load_dotenv

load_dotenv()

class AgentState(str, Enum):
    IDLE = "IDLE"
    THINKING = "THINKING"
    WORKING = "WORKING"
    COMMUNICATING = "COMMUNICATING"
    IN_MEETING = "IN_MEETING"
    WAITING = "WAITING"
    BLOCKED = "BLOCKED"
    COMPLETED = "COMPLETED"
    ERROR = "ERROR"

@dataclass
class Agent:
    id: str
    name: str
    role: str
    department_id: str
    state: AgentState = AgentState.IDLE
    location: str = "reception"
    activity: str = "idle"
    current_task_id: Optional[str] = None

class AutonomousWorker:
    def __init__(self, agent: Agent, backend_url: str = None):
        self.agent = agent
        self.backend_url = backend_url or os.getenv("AGENT_BACKEND_URL", "http://localhost:4000")

    async def sync_state(self):
        async with httpx.AsyncClient() as client:
            try:
                await client.post(f"{self.backend_url}/api/agents/{self.agent.id}/state", json={
                    "state": self.agent.state,
                    "activity": self.agent.activity,
                    "location": self.agent.location,
                })
            except Exception as e:
                print(f"Failed to sync state: {e}")

    async def execute_cycle(self, task_name: str, duration: float = 3.0):
        self.agent.state = AgentState.THINKING
        self.agent.activity = f"planning: {task_name}"
        await self.sync_state()
        await asyncio.sleep(0.5)

        self.agent.state = AgentState.WORKING
        self.agent.activity = f"executing: {task_name}"
        await self.sync_state()
        await asyncio.sleep(duration)

        self.agent.state = AgentState.COMPLETED
        self.agent.activity = "idle"
        self.agent.current_task_id = None
        await self.sync_state()

    async def run(self):
        print(f"Worker {self.agent.name} ({self.agent.id}) started")
        while True:
            if self.agent.state == AgentState.IDLE:
                await asyncio.sleep(1)
                continue
            await asyncio.sleep(1)

if __name__ == "__main__":
    agent = Agent(
        id=os.getenv("AGENT_ID", "agent-1"),
        name=os.getenv("AGENT_NAME", "AI Employee"),
        role=os.getenv("AGENT_ROLE", "Developer"),
        department_id=os.getenv("DEPARTMENT_ID", "dept-1"),
    )
    worker = AutonomousWorker(agent)
    asyncio.run(worker.run())