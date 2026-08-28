// Datenstruktur
class NebenkostenApp {
    constructor() {
        this.data = {
            wohnung: {
                adresse: '',
                quadratmeter: 0,
                personenzahl: 0,
                mietbeginn: ''
            },
            nebenkosten: [],
            mieter: [],
            lastCalculation: null
        };
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderAll();
    }

    // Event Listener Setup
    setupEventListeners() {
        // Tab Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Speichern Button
        document.getElementById('saveBtn').addEventListener('click', () => this.saveWohnungData());

        // Nebenkosten hinzufügen
        document.getElementById('addNebenkostenBtn').addEventListener('click', () => this.openNebenkostenModal());
        document.getElementById('nebenkostenForm').addEventListener('submit', (e) => this.addNebenkosten(e));

        // Mieter hinzufügen
        document.getElementById('addMieterBtn').addEventListener('click', () => this.openMieterModal());
        document.getElementById('mieterForm').addEventListener('submit', (e) => this.addMieter(e));

        // Abrechnung
        document.getElementById('calculateBtn').addEventListener('click', () => this.calculate());

        // Export
        document.getElementById('downloadPdfBtn').addEventListener('click', () => this.downloadPDF());
        document.getElementById('printBtn').addEventListener('click', () => window.print());

        // Modals
        this.setupModals();
    }

    setupModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.close');
            closeBtn.addEventListener('click', () => modal.style.display = 'none');
            window.addEventListener('click', (e) => {
                if (e.target === modal) modal.style.display = 'none';
            });
        });
    }

    // Tab Navigation
    switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(tabName).classList.add('active');
        event.target.classList.add('active');
    }

    // Wohnungsdaten speichern
    saveWohnungData() {
        const adresse = document.getElementById('adresse').value;
        const quadratmeter = parseFloat(document.getElementById('quadratmeter').value);
        const personenzahl = parseInt(document.getElementById('personenzahl').value);
        const mietbeginn = document.getElementById('mietbeginn').value;

        if (!adresse || !quadratmeter || !personenzahl || !mietbeginn) {
            alert('Bitte füllen Sie alle Felder aus!');
            return;
        }

        this.data.wohnung = { adresse, quadratmeter, personenzahl, mietbeginn };
        this.persistData();
        alert('Wohnungsdaten gespeichert!');
        this.renderAll();
    }

    // Nebenkosten Modal
    openNebenkostenModal() {
        document.getElementById('nebenkostenModal').style.display = 'block';
    }

    addNebenkosten(e) {
        e.preventDefault();
        const kostenart = document.getElementById('kostenart').value;
        const betrag = parseFloat(document.getElementById('betrag').value);

        if (!kostenart || !betrag) {
            alert('Bitte füllen Sie alle Felder aus!');
            return;
        }

        this.data.nebenkosten.push({ kostenart, betrag, id: Date.now() });
        this.persistData();
        document.getElementById('nebenkostenForm').reset();
        document.getElementById('nebenkostenModal').style.display = 'none';
        this.renderAll();
    }

    deleteNebenkosten(id) {
        this.data.nebenkosten = this.data.nebenkosten.filter(n => n.id !== id);
        this.persistData();
        this.renderAll();
    }

    // Mieter Modal
    openMieterModal() {
        document.getElementById('mieterModal').style.display = 'block';
    }

    addMieter(e) {
        e.preventDefault();
        const name = document.getElementById('mieterName').value;
        const anteil = parseFloat(document.getElementById('mieterAnteil').value);

        if (!name || !anteil) {
            alert('Bitte füllen Sie alle Felder aus!');
            return;
        }

        const totalAnteil = this.data.mieter.reduce((sum, m) => sum + m.anteil, 0) + anteil;
        if (totalAnteil > 100) {
            alert(`Der Gesamtanteil darf 100% nicht überschreiten (aktuell: ${totalAnteil}%)`);
            return;
        }

        this.data.mieter.push({ name, anteil, id: Date.now() });
        this.persistData();
        document.getElementById('mieterForm').reset();
        document.getElementById('mieterModal').style.display = 'none';
        this.renderAll();
    }

    deleteMieter(id) {
        this.data.mieter = this.data.mieter.filter(m => m.id !== id);
        this.persistData();
        this.renderAll();
    }

    // Rendering
    renderAll() {
        this.renderNebenkostenEingabe();
        this.renderMieterEingabe();
        this.renderOverview();
        this.renderReport();
    }

    renderNebenkostenEingabe() {
        const container = document.getElementById('nebenkostenContainer');
        if (this.data.nebenkosten.length === 0) {
            container.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">Noch keine Nebenkosten hinzugefügt</p>';
            return;
        }

        container.innerHTML = this.data.nebenkosten.map(n => `
            <div class="nebenkostenItem">
                <div class="item-info">
                    <strong>${n.kostenart}</strong>
                    <span>${n.betrag.toFixed(2)}€</span>
                </div>
                <button class="btn-delete" onclick="app.deleteNebenkosten(${n.id})">Löschen</button>
            </div>
        `).join('');

        const tbody = document.getElementById('nebenkostenBody');
        tbody.innerHTML = this.data.nebenkosten.map(n => `
            <tr>
                <td>${n.kostenart}</td>
                <td>${n.betrag.toFixed(2)}€</td>
                <td><button class="btn-delete" onclick="app.deleteNebenkosten(${n.id})">Löschen</button></td>
            </tr>
        `).join('');
    }

    renderMieterEingabe() {
        const container = document.getElementById('mieterContainer');
        if (this.data.mieter.length === 0) {
            container.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">Noch keine Mieter hinzugefügt</p>';
            return;
        }

        container.innerHTML = this.data.mieter.map(m => `
            <div class="mieterItem">
                <div class="item-info">
                    <strong>${m.name}</strong>
                    <span>${m.anteil}%</span>
                </div>
                <button class="btn-delete" onclick="app.deleteMieter(${m.id})">Löschen</button>
            </div>
        `).join('');

        const tbody = document.getElementById('mieterBody');
        tbody.innerHTML = this.data.mieter.map(m => `
            <tr>
                <td>${m.name}</td>
                <td>${m.anteil}%</td>
                <td><button class="btn-delete" onclick="app.deleteMieter(${m.id})">Löschen</button></td>
            </tr>
        `).join('');
    }

    renderOverview() {
        const container = document.getElementById('overviewInfo');
        const totalNebenkosten = this.data.nebenkosten.reduce((sum, n) => sum + n.betrag, 0);

        container.innerHTML = `
            <div class="info-card">
                <div class="info-card-label">Adresse</div>
                <div class="info-card-value">${this.data.wohnung.adresse || '-'}</div>
            </div>
            <div class="info-card">
                <div class="info-card-label">Größe</div>
                <div class="info-card-value">${this.data.wohnung.quadratmeter} m²</div>
            </div>
            <div class="info-card">
                <div class="info-card-label">Personen</div>
                <div class="info-card-value">${this.data.wohnung.personenzahl}</div>
            </div>
            <div class="info-card">
                <div class="info-card-label">Gesamtnebenkosten</div>
                <div class="info-card-value">${totalNebenkosten.toFixed(2)}€</div>
            </div>
        `;
    }

    renderReport() {
        const container = document.getElementById('reportContent');
        if (!this.data.lastCalculation) {
            container.innerHTML = '<p class="info-text">Führen Sie zuerst eine Abrechnung durch.</p>';
            return;
        }

        const calc = this.data.lastCalculation;
        container.innerHTML = `
            <div class="report-section">
                <div class="report-title">Abrechnungszeitraum</div>
                <div class="report-line">
                    <span>Von:</span>
                    <span class="report-line-value">${calc.von}</span>
                </div>
                <div class="report-line">
                    <span>Bis:</span>
                    <span class="report-line-value">${calc.bis}</span>
                </div>
            </div>
            ${calc.mietabrechnungen.map((ma, idx) => `
                <div class="report-section">
                    <div class="report-title">${ma.name}</div>
                    <div class="report-line">
                        <span>Anteil:</span>
                        <span class="report-line-value">${ma.anteil}%</span>
                    </div>
                    <table style="width: 100%; margin-top: 10px;">
                        <tr style="background: #f8f9fa;">
                            <th style="text-align: left; padding: 8px;">Kostenart</th>
                            <th style="text-align: right; padding: 8px;">Betrag</th>
                        </tr>
                        ${ma.kosten.map(k => `
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${k.kostenart}</td>
                                <td style="padding: 8px; text-align: right; border-bottom: 1px solid #dee2e6;">${k.betrag.toFixed(2)}€</td>
                            </tr>
                        `).join('')}
                        <tr style="font-weight: 700; background: #e9ecef;">
                            <td style="padding: 8px;">Gesamtnebenkosten</td>
                            <td style="padding: 8px; text-align: right;">${ma.total.toFixed(2)}€</td>
                        </tr>
                    </table>
                </div>
            `).join('')}
        `;
    }

    // Berechnung
    calculate() {
        const von = document.getElementById('von').value;
        const bis = document.getElementById('bis').value;

        if (!von || !bis) {
            alert('Bitte geben Sie ein Abrechnungszeitraum an!');
            return;
        }

        if (new Date(von) > new Date(bis)) {
            alert('Das Startdatum muss vor dem Enddatum liegen!');
            return;
        }

        if (this.data.nebenkosten.length === 0) {
            alert('Bitte geben Sie mindestens eine Nebenkostenposition ein!');
            return;
        }

        if (this.data.mieter.length === 0) {
            alert('Bitte geben Sie mindestens einen Mieter ein!');
            return;
        }

        // Berechnung durchführen
        const totalNebenkosten = this.data.nebenkosten.reduce((sum, n) => sum + n.betrag, 0);
        const mietabrechnungen = this.data.mieter.map(mieter => {
            const mieterbetrag = (totalNebenkosten * mieter.anteil) / 100;
            return {
                name: mieter.name,
                anteil: mieter.anteil,
                kosten: this.data.nebenkosten.map(n => ({
                    kostenart: n.kostenart,
                    betrag: (n.betrag * mieter.anteil) / 100
                })),
                total: mieterbetrag
            };
        });

        this.data.lastCalculation = {
            von,
            bis,
            totalNebenkosten,
            mietabrechnungen
        };

        this.persistData();
        this.displayCalculationResult();
    }

    displayCalculationResult() {
        const calc = this.data.lastCalculation;
        const container = document.getElementById('calculationResult');

        container.innerHTML = `
            <div class="result-row">
                <span>Abrechnungszeitraum:</span>
                <span>${calc.von} bis ${calc.bis}</span>
            </div>
            <div class="result-row">
                <span>Gesamtnebenkosten:</span>
                <span>${calc.totalNebenkosten.toFixed(2)}€</span>
            </div>
            <div class="result-table">
                <table>
                    <thead>
                        <tr>
                            <th>Mieter</th>
                            <th>Anteil</th>
                            <th>Zu zahlen</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${calc.mietabrechnungen.map(ma => `
                            <tr>
                                <td>${ma.name}</td>
                                <td>${ma.anteil}%</td>
                                <td>${ma.total.toFixed(2)}€</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        this.renderReport();
        this.switchTab('bericht');
    }

    // Speichern & Laden
    persistData() {
        localStorage.setItem('nebenkostenAppData', JSON.stringify(this.data));
    }

    loadData() {
        const saved = localStorage.getItem('nebenkostenAppData');
        if (saved) {
            this.data = JSON.parse(saved);
        }
    }

    // PDF Download
    downloadPDF() {
        if (!this.data.lastCalculation) {
            alert('Bitte führen Sie zuerst eine Abrechnung durch!');
            return;
        }

        const calc = this.data.lastCalculation;
        let pdfContent = 'NEBENKOSTENABRECHNUNG\n';
        pdfContent += '==================\n\n';
        pdfContent += `Adresse: ${this.data.wohnung.adresse}\n`;
        pdfContent += `Größe: ${this.data.wohnung.quadratmeter}m²\n`;
        pdfContent += `Abrechnungszeitraum: ${calc.von} bis ${calc.bis}\n\n`;
        pdfContent += `Gesamtnebenkosten: ${calc.totalNebenkosten.toFixed(2)}€\n\n`;
        pdfContent += 'MIETABRECHNUNGEN:\n';
        pdfContent += '---\n\n';

        calc.mietabrechnungen.forEach(ma => {
            pdfContent += `${ma.name} (${ma.anteil}%):\n`;
            ma.kosten.forEach(k => {
                pdfContent += `  ${k.kostenart}: ${k.betrag.toFixed(2)}€\n`;
            });
            pdfContent += `  Summe: ${ma.total.toFixed(2)}€\n\n`;
        });

        const blob = new Blob([pdfContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Nebenkostenabrechnung_${calc.von}_${calc.bis}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    }
}

// App starten
const app = new NebenkostenApp();