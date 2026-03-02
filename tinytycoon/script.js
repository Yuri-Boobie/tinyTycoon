const Game = {
    state: {
        gold: 0,
        totalGold: 0,
        clicks: 0,
        clickPower: 1,
        prodMult: 1,
        workers: { miner: 0, engineer: 0 },
        upgrades: { doubleClick: false, efficiency: false },
        lastSave: Date.now()
    },

    config: {
        workers: {
            miner: { name: 'Minerador', cost: 10, prod: 1 },
            engineer: { name: 'Engenheiro', cost: 100, prod: 10 }
        },
        upgrades: {
            doubleClick: { name: 'Clique Duplo', cost: 200, desc: '2x ouro/clique' },
            efficiency: { name: 'Eficiência', cost: 500, desc: '+50% produção' }
        }
    },

    init() {
        this.load();
        this.render();
        this.startGameLoop();
        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('mine-btn').onclick = () => this.mine();
        document.getElementById('reset').onclick = () => this.reset();
    },

    mine() {
        const gain = this.state.clickPower;
        this.state.gold += gain;
        this.state.totalGold += gain;
        this.state.clicks++;
        this.updateUI();
        this.save();
    },

    getOPS() {
        let ops = (this.state.workers.miner * 1) + (this.state.workers.engineer * 10);
        return Math.floor(ops * this.state.prodMult);
    },

    getWorkerCost(type) {
        const base = this.config.workers[type].cost;
        const count = this.state.workers[type];
        return Math.floor(base * Math.pow(1.15, count));
    },

    buyWorker(type) {
        const cost = this.getWorkerCost(type);
        if (this.state.gold >= cost) {
            this.state.gold -= cost;
            this.state.workers[type]++;
            this.updateUI();
            this.renderShop();
            this.save();
        }
    },

    buyUpgrade(id) {
        const upg = this.config.upgrades[id];
        if (this.state.gold >= upg.cost && !this.state.upgrades[id]) {
            this.state.gold -= upg.cost;
            this.state.upgrades[id] = true;
            
            if (id === 'doubleClick') this.state.clickPower *= 2;
            if (id === 'efficiency') this.state.prodMult *= 1.5;
            
            this.updateUI();
            this.renderUpgrades();
            this.save();
        }
    },

    tick() {
        const ops = this.getOPS();
        if (ops > 0) {
            this.state.gold += ops;
            this.state.totalGold += ops;
            this.updateUI();
        }
    },

    render() {
        this.renderShop();
        this.renderUpgrades();
        this.updateUI();
    },

    renderShop() {
        const container = document.getElementById('workers-list');
        container.innerHTML = '';
        
        Object.keys(this.config.workers).forEach(key => {
            const w = this.config.workers[key];
            const cost = this.getWorkerCost(key);
            const count = this.state.workers[key];
            
            const div = document.createElement('div');
            div.className = 'item';
            div.innerHTML = `
                <div class="item-info">
                    <h3>${w.name} (${count})</h3>
                    <p>+${w.prod} ouro/s</p>
                </div>
                <button class="buy-btn" onclick="Game.buyWorker('${key}')" id="btn-worker-${key}">
                    ${cost} 💰
                </button>
            `;
            container.appendChild(div);
        });
    },

    renderUpgrades() {
        const container = document.getElementById('upgrades-list');
        container.innerHTML = '';
        
        Object.keys(this.config.upgrades).forEach(key => {
            const u = this.config.upgrades[key];
            const bought = this.state.upgrades[key];
            
            const div = document.createElement('div');
            div.className = 'item';
            div.innerHTML = `
                <div class="item-info">
                    <h3>${u.name}</h3>
                    <p>${u.desc}</p>
                </div>
                <button class="buy-btn ${bought ? 'bought' : ''}" 
                    onclick="Game.buyUpgrade('${key}')" 
                    id="btn-upg-${key}"
                    ${bought ? 'disabled' : ''}>
                    ${bought ? 'COMPRADO' : u.cost + ' 💰'}
                </button>
            `;
            container.appendChild(div);
        });
    },

    updateUI() {
        document.getElementById('gold').textContent = Math.floor(this.state.gold);
        document.getElementById('ops').textContent = this.getOPS();
        document.getElementById('clicks').textContent = this.state.clicks;
        document.getElementById('total').textContent = Math.floor(this.state.totalGold);
        
        // Atualiza botões de workers
        Object.keys(this.config.workers).forEach(key => {
            const btn = document.getElementById(`btn-worker-${key}`);
            if (btn) btn.disabled = this.state.gold < this.getWorkerCost(key);
        });
        
        // Atualiza botões de upgrades
        Object.keys(this.config.upgrades).forEach(key => {
            const btn = document.getElementById(`btn-upg-${key}`);
            if (btn) btn.disabled = this.state.gold < this.config.upgrades[key].cost || this.state.upgrades[key];
        });
    },

    save() {
        localStorage.setItem('tinyTycoon', JSON.stringify(this.state));
        document.getElementById('status').textContent = 'Salvo!';
        setTimeout(() => document.getElementById('status').textContent = 'Ok', 1000);
    },

    load() {
        const saved = localStorage.getItem('tinyTycoon');
        if (saved) {
            this.state = { ...this.state, ...JSON.parse(saved) };
        }
    },

    reset() {
        if (confirm('Resetar progresso?')) {
            localStorage.removeItem('tinyTycoon');
            location.reload();
        }
    },

    startGameLoop() {
        setInterval(() => this.tick(), 1000);
        setInterval(() => this.save(), 5000);
    }
};

// Inicia o jogo
Game.init();