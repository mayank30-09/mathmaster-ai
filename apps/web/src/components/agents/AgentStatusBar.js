export class AgentStatusBar {
  constructor(containerEl) {
    this.container = containerEl;
    this.agents = [
      { id: 'decomposer', name: 'Decomposer', role: 'Problem Structure & Domain', status: 'idle', message: 'Waiting for input...' },
      { id: 'solver', name: 'Solver', role: 'Symbolic Math Engine', status: 'idle', message: 'Waiting...' },
      { id: 'verifier', name: 'Verifier', role: 'Backward Substitution', status: 'idle', message: 'Waiting...' },
      { id: 'educator', name: 'Educator', role: 'Pedagogical Summaries', status: 'idle', message: 'Waiting...' }
    ];
    this.render();
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="agent-status-bar">
        <div class="panel-title">Multi-Agent Swarm Pipeline</div>
        <div class="agent-cards-grid">
          ${this.agents.map(agent => `
            <div id="agent-card-${agent.id}" class="agent-card status-${agent.status}">
              <div class="agent-card-header">
                <span class="agent-name">${agent.name}</span>
                <span class="agent-badge badge-${agent.status}">${agent.status}</span>
              </div>
              <div class="agent-role">${agent.role}</div>
              <div class="agent-msg">${agent.message}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  update(id, status, message) {
    this.updateAgent(id, status, message);
  }

  updateAgent(id, status, message) {
    const agent = this.agents.find(a => a.id === id);
    if (!agent) return;

    agent.status = status;
    agent.message = message;

    const cardEl = this.container.querySelector(`#agent-card-${id}`);
    if (cardEl) {
      cardEl.className = `agent-card status-${status}`;
      const badgeEl = cardEl.querySelector('.agent-badge');
      if (badgeEl) {
        badgeEl.className = `agent-badge badge-${status}`;
        badgeEl.textContent = status;
      }
      const msgEl = cardEl.querySelector('.agent-msg');
      if (msgEl) {
        msgEl.textContent = message;
      }
    }
  }

  reset() {
    this.resetAll();
  }

  resetAll() {
    this.agents.forEach(a => {
      a.status = 'idle';
      a.message = 'Waiting...';
    });
    this.render();
  }
}
