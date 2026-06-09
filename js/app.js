document.addEventListener('DOMContentLoaded', () => {
    
    // --- GLOBAL STATE ---
    const globalState = {
        role: 'admin',
        fases: ['Fase 1', 'Fase 2', 'Fase 3', 'Fase 4'],
        sectores: ['Talud Este', 'Talud Norte', 'Talud Sur', 'Talud Oeste'],
        usuarios: [
            { id: 1, nombre: 'Mauricio Cofré', rol: 'admin', division: 'División Chuquicamata' }
        ]
    };

    // Elements
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggle-sidebar');
    const navLinks = document.querySelectorAll('.nav-link');
    const formContainer = document.getElementById('form-container');
    const contentHeading = document.getElementById('content-heading');
    const contentSubheading = document.getElementById('content-subheading');
    const currentPageTitle = document.getElementById('current-page-title');
    const headerActions = document.getElementById('header-actions');
    const breadcrumbParent = document.getElementById('breadcrumb-parent');
    
    // Role Switcher
    const roleSelector = document.getElementById('role-selector');
    const navConfig = document.getElementById('nav-config');
    const navSystemTitle = document.getElementById('nav-system-title');

    roleSelector.addEventListener('change', (e) => {
        globalState.role = e.target.value;
        if (globalState.role === 'admin') {
            navConfig.style.display = 'flex';
            navSystemTitle.style.display = 'block';
        } else {
            navConfig.style.display = 'none';
            navSystemTitle.style.display = 'none';
            // If user is on config page, redirect to home
            const currentActive = document.querySelector('.nav-link.active');
            if (currentActive && currentActive.getAttribute('data-target') === 'config') {
                loadView('home');
            }
        }
    });

    // Sidebar Toggle
    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });

    // --- VIEW DEFINITIONS ---
    function getViews() {
        return {
            'home': {
                title: 'Accesos Directos',
                subheading: 'Bienvenido al panel principal de gestión.',
                parent: 'Inicio',
                headerButton: null,
                html: `
                    <div class="dashboard-grid fade-in">
                        <!-- Flujo Caudal Card -->
                        <div class="dash-card">
                            <div class="card-icon"><i class="ri-water-flash-fill"></i></div>
                            <h3>Flujo Caudal</h3>
                            <p>Gestione y monitoree los registros diarios de mediciones de caudal en las distintas estaciones.</p>
                            <div class="card-actions">
                                <button class="btn btn-outline nav-route" data-target="list-flujo-caudal">Ver Historial</button>
                                <button class="btn btn-primary nav-route" data-target="form-flujo-caudal"><i class="ri-add-line"></i> Agregar</button>
                            </div>
                        </div>
                        <!-- Pozos Card -->
                        <div class="dash-card">
                            <div class="card-icon"><i class="ri-drop-fill"></i></div>
                            <h3>Control de Pozos</h3>
                            <p>Mantenga actualizado el estado, profundidad y niveles de agua de los pozos de monitoreo.</p>
                            <div class="card-actions">
                                <button class="btn btn-outline nav-route" data-target="list-pozos">Ver Historial</button>
                                <button class="btn btn-primary nav-route" data-target="form-pozos"><i class="ri-add-line"></i> Agregar</button>
                            </div>
                        </div>
                        <!-- Riesgo Card -->
                        <div class="dash-card">
                            <div class="card-icon"><i class="ri-shield-cross-fill"></i></div>
                            <h3>Riesgo Corporativo</h3>
                            <p>Declare y evalúe nuevos riesgos operativos o corporativos detectados en la plataforma.</p>
                            <div class="card-actions">
                                <button class="btn btn-outline nav-route" data-target="list-riesgo-corporativo">Ver Historial</button>
                                <button class="btn btn-primary nav-route" data-target="form-riesgo-corporativo"><i class="ri-add-line"></i> Agregar</button>
                            </div>
                        </div>
                    </div>
                `
            },
            'config': {
                title: 'Configuración de Sistema',
                subheading: 'Gestión de usuarios, fases y sectores (Solo Administradores).',
                parent: 'Sistema',
                headerButton: null,
                html: `
                    <div class="config-grid fade-in">
                        <div class="config-section">
                            <h3>Añadir Fase</h3>
                            <div class="form-group" style="margin-bottom: 10px;">
                                <input type="text" id="nueva_fase" placeholder="Nombre de la nueva Fase">
                            </div>
                            <button class="btn btn-outline btn-sm" id="btn-add-fase">Crear Fase</button>
                            <ul id="lista-fases" style="margin-top: 15px; padding-left: 20px; color: var(--text-muted); font-size: 14px;">
                                ${globalState.fases.map(f => `<li>${f}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="config-section">
                            <h3>Añadir Sector</h3>
                            <div class="form-group" style="margin-bottom: 10px;">
                                <input type="text" id="nuevo_sector" placeholder="Nombre del nuevo Sector">
                            </div>
                            <button class="btn btn-outline btn-sm" id="btn-add-sector">Crear Sector</button>
                            <ul id="lista-sectores" style="margin-top: 15px; padding-left: 20px; color: var(--text-muted); font-size: 14px;">
                                ${globalState.sectores.map(s => `<li>${s}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="config-section full-width" style="grid-column: 1 / -1;">
                            <h3>Gestión de Usuarios</h3>
                            <form id="form-add-user" style="display: flex; gap: 15px; align-items: flex-end; margin-bottom: 20px;">
                                <div class="form-group" style="flex:1;">
                                    <label>Nombre</label>
                                    <input type="text" id="nuevo_usr_nombre" required>
                                </div>
                                <div class="form-group" style="flex:1;">
                                    <label>Rol</label>
                                    <select id="nuevo_usr_rol">
                                        <option value="user">Usuario</option>
                                        <option value="admin">Administrador</option>
                                    </select>
                                </div>
                                <div class="form-group" style="flex:1;">
                                    <label>División</label>
                                    <select id="nuevo_usr_division">
                                        <option value="División Chuquicamata">Chuquicamata</option>
                                        <option value="División Andina">Andina</option>
                                        <option value="División El Teniente">El Teniente</option>
                                    </select>
                                </div>
                                <button type="submit" class="btn btn-primary">Crear Usuario</button>
                            </form>
                            <div class="table-responsive">
                                <table class="data-table">
                                    <thead><tr><th>ID</th><th>Nombre</th><th>Rol</th><th>División</th></tr></thead>
                                    <tbody id="lista-usuarios">
                                        ${globalState.usuarios.map(u => `<tr><td>${u.id}</td><td>${u.nombre}</td><td>${u.rol === 'admin' ? 'Administrador' : 'Usuario'}</td><td>${u.division}</td></tr>`).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                `
            },
            
            // --- FLUJO CAUDAL ---
            'list-flujo-caudal': {
                title: 'Historial: Flujo Caudal',
                subheading: 'Listado de todos los registros históricos de mediciones.',
                parent: 'Flujo Caudal',
                headerButton: { target: 'form-flujo-caudal', text: 'Nuevo Registro' },
                html: `
                    <div class="table-responsive fade-in">
                        <table class="data-table">
                            <thead><tr><th>Fecha</th><th>Sensor ID</th><th>Ubicación</th><th>Caudal (L/s)</th><th>Estado</th></tr></thead>
                            <tbody>
                                <tr><td>2026-06-08</td><td>SNSR-001</td><td>Estación Norte</td><td>15.5</td><td><span class="status-badge status-success">Normal</span></td></tr>
                                <tr><td>2026-06-07</td><td>SNSR-002</td><td>Estación Sur</td><td>18.2</td><td><span class="status-badge status-warning">Alerta</span></td></tr>
                            </tbody>
                        </table>
                    </div>
                `
            },
            'form-flujo-caudal': {
                title: 'Nuevo: Flujo Caudal',
                subheading: 'Ingrese los datos correspondientes a la nueva medición.',
                parent: 'Flujo Caudal',
                headerButton: { target: 'list-flujo-caudal', text: 'Volver al Historial', icon: 'ri-arrow-left-line', outline: true },
                html: `
                    <form id="form-flujo-caudal" class="fade-in">
                        <div class="form-grid">
                            <div class="form-group"><label for="fecha">Fecha de Medición</label><input type="date" id="fecha" required></div>
                            <div class="form-group"><label for="caudal">Caudal (L/s)</label><input type="number" step="0.01" id="caudal" placeholder="Ej: 15.5" required></div>
                            <div class="form-group"><label for="ubicacion">Ubicación / Punto de Control</label>
                                <select id="ubicacion" required>
                                    <option value="">Seleccione una ubicación</option>
                                    <option value="norte">Estación Norte</option>
                                    <option value="sur">Estación Sur</option>
                                </select>
                            </div>
                            <div class="form-group"><label for="sensor">ID del Sensor</label><input type="text" id="sensor" placeholder="Ej: SNSR-001" required></div>
                            <div class="form-group full-width"><label for="observaciones">Observaciones</label><textarea id="observaciones"></textarea></div>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-outline nav-route" data-target="list-flujo-caudal">Cancelar</button>
                            <button type="submit" class="btn btn-primary"><i class="ri-save-line"></i> Guardar Registro</button>
                        </div>
                    </form>
                `
            },

            // --- POZOS ---
            'list-pozos': {
                title: 'Historial: Pozos',
                subheading: 'Listado de pozos de monitoreo y su estado actual.',
                parent: 'Pozos',
                headerButton: { target: 'form-pozos', text: 'Nuevo Registro' },
                html: `
                    <div class="table-responsive fade-in">
                        <table class="data-table">
                            <thead><tr><th>ID Pozo</th><th>Última Inspección</th><th>Profundidad (m)</th><th>Nivel Agua (m)</th><th>Estado</th></tr></thead>
                            <tbody>
                                <tr><td>PZ-104</td><td>2026-06-01</td><td>150.5</td><td>45.2</td><td><span class="status-badge status-success">Operativo</span></td></tr>
                            </tbody>
                        </table>
                    </div>
                `
            },
            'form-pozos': {
                title: 'Nuevo: Control de Pozo',
                subheading: 'Ingrese la información actualizada del estado del pozo.',
                parent: 'Pozos',
                headerButton: { target: 'list-pozos', text: 'Volver al Historial', icon: 'ri-arrow-left-line', outline: true },
                html: `
                    <form id="form-pozos" class="fade-in">
                        <div class="form-grid">
                            <div class="form-group"><label for="id_pozo">ID del Pozo</label><input type="text" id="id_pozo" placeholder="Ej: PZ-104" required></div>
                            <div class="form-group"><label for="fecha_inspeccion">Fecha de Inspección</label><input type="date" id="fecha_inspeccion" required></div>
                            <div class="form-group"><label for="profundidad">Profundidad Total (m)</label><input type="number" step="0.1" id="profundidad" required></div>
                            <div class="form-group"><label for="nivel_agua">Nivel de Agua (m)</label><input type="number" step="0.1" id="nivel_agua" required></div>
                            <div class="form-group"><label for="estado">Estado Operativo</label>
                                <select id="estado" required>
                                    <option value="operativo">Operativo</option>
                                    <option value="mantenimiento">En Mantenimiento</option>
                                </select>
                            </div>
                            <div class="form-group full-width"><label for="comentarios_pozo">Comentarios / Anomalías</label><textarea id="comentarios_pozo"></textarea></div>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-outline nav-route" data-target="list-pozos">Cancelar</button>
                            <button type="submit" class="btn btn-primary"><i class="ri-drop-line"></i> Guardar Registro</button>
                        </div>
                    </form>
                `
            },

            // --- RIESGO CORPORATIVO ---
            'list-riesgo-corporativo': {
                title: 'Historial: Riesgos',
                subheading: 'Listado de riesgos operativos y corporativos detectados.',
                parent: 'Riesgo Corporativo',
                headerButton: { target: 'form-riesgo-corporativo', text: 'Nuevo Registro' },
                html: `
                    <div class="table-responsive fade-in" style="overflow-x: auto; padding-bottom: 20px;">
                        <table class="data-table" style="min-width: 2000px; white-space: nowrap;">
                            <thead>
                                <tr style="background-color: var(--secondary-color);">
                                    <th colspan="6" style="text-align: center; border-right: 1px solid var(--border-color);">Información General</th>
                                    <th colspan="6" style="text-align: center; border-right: 1px solid var(--border-color);">Estado de Alerta</th>
                                    <th colspan="7" style="text-align: center; border-right: 1px solid var(--border-color);">Impacto de Inestabilidad</th>
                                    <th style="text-align: center; position: sticky; right: 0; background: var(--secondary-color); z-index: 10;">Acciones</th>
                                </tr>
                                <tr>
                                    <!-- S1 -->
                                    <th>ID</th><th>Fecha</th><th>División</th><th>Periodo</th><th>Fase</th><th style="border-right: 1px solid var(--border-color);">Sector</th>
                                    <!-- S3 -->
                                    <th>Alertado</th><th>Nivel Alerta</th><th>Vel. Despl.</th><th>T. Activación</th><th>Despl. Acum.</th><th style="border-right: 1px solid var(--border-color);">Vel. Real</th>
                                    <!-- S4 -->
                                    <th>Coord. E</th><th>Coord. N</th><th>Cota Real</th><th>Ubic. Geo.</th><th>Volumen</th><th>Altura</th><th style="border-right: 1px solid var(--border-color);">Longitud</th>
                                    <!-- Actions -->
                                    <th style="text-align: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">Opciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                <!-- Row 1 -->
                                <tr>
                                    <td><strong>RC-2026-001</strong></td><td>2026-06-08</td><td>Chuquicamata</td><td>Junio-2026</td><td>Fase 4</td><td style="border-right: 1px solid var(--border-color);">Talud Norte</td>
                                    <td>Sí</td><td><span class="status-badge" style="background: rgba(238, 93, 80, 0.1); color: var(--danger);">🔴 Rojo</span></td><td>12.5</td><td>4.2</td><td>25.0</td><td style="border-right: 1px solid var(--border-color);">11.0</td>
                                    <td>104500.50</td><td>80200.10</td><td>3200.00</td><td>Sector A-1</td><td>450.0</td><td>15.2</td><td style="border-right: 1px solid var(--border-color);">30.5</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-001')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-001')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-001')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                                <!-- Row 2 -->
                                <tr>
                                    <td><strong>RC-2026-002</strong></td><td>2026-06-07</td><td>Chuquicamata</td><td>Junio-2026</td><td>Fase 3</td><td style="border-right: 1px solid var(--border-color);">Talud Este</td>
                                    <td>Sí</td><td><span class="status-badge status-warning">🟡 Amarillo</span></td><td>5.2</td><td>12.0</td><td>8.5</td><td style="border-right: 1px solid var(--border-color);">5.0</td>
                                    <td>105000.00</td><td>80500.00</td><td>3150.00</td><td>Sector B-2</td><td>120.5</td><td>8.0</td><td style="border-right: 1px solid var(--border-color);">15.0</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-002')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-002')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-002')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                                <!-- Row 3 -->
                                <tr>
                                    <td><strong>RC-2026-003</strong></td><td>2026-06-05</td><td>Andina</td><td>Junio-2026</td><td>Fase 2</td><td style="border-right: 1px solid var(--border-color);">Talud Oeste</td>
                                    <td>Sí</td><td><span class="status-badge" style="background: rgba(255, 155, 84, 0.1); color: #E67E22;">🟠 Naranja</span></td><td>8.4</td><td>6.5</td><td>15.2</td><td style="border-right: 1px solid var(--border-color);">8.0</td>
                                    <td>102000.10</td><td>81000.20</td><td>3400.50</td><td>Sector C-3</td><td>310.2</td><td>12.5</td><td style="border-right: 1px solid var(--border-color);">22.0</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-003')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-003')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-003')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                                <!-- Row 4 -->
                                <tr>
                                    <td><strong>RC-2026-004</strong></td><td>2026-06-02</td><td>El Teniente</td><td>Junio-2026</td><td>Fase 4</td><td style="border-right: 1px solid var(--border-color);">Talud Sur</td>
                                    <td>No</td><td><span class="status-badge" style="background: #f1f3f8; color: var(--text-muted);">No Alertado</span></td><td>1.1</td><td>0.0</td><td>2.1</td><td style="border-right: 1px solid var(--border-color);">1.0</td>
                                    <td>108000.00</td><td>82000.00</td><td>2800.00</td><td>Sector D-1</td><td>0.0</td><td>0.0</td><td style="border-right: 1px solid var(--border-color);">0.0</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-004')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-004')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-004')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                                <!-- Row 5 -->
                                <tr>
                                    <td><strong>RC-2026-005</strong></td><td>2026-05-28</td><td>Chuquicamata</td><td>Mayo-2026</td><td>Fase 1</td><td style="border-right: 1px solid var(--border-color);">Talud Norte</td>
                                    <td>Sí</td><td><span class="status-badge status-success">🟢 Verde</span></td><td>2.5</td><td>24.0</td><td>5.0</td><td style="border-right: 1px solid var(--border-color);">2.0</td>
                                    <td>104800.00</td><td>80100.00</td><td>3250.00</td><td>Sector A-2</td><td>15.0</td><td>2.1</td><td style="border-right: 1px solid var(--border-color);">5.5</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-005')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-005')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-005')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                                <!-- Row 6 -->
                                <tr>
                                    <td><strong>RC-2026-006</strong></td><td>2026-05-15</td><td>Andina</td><td>Mayo-2026</td><td>Fase 3</td><td style="border-right: 1px solid var(--border-color);">Talud Este</td>
                                    <td>Sí</td><td><span class="status-badge status-warning">🟡 Amarillo</span></td><td>4.8</td><td>2.0</td><td>4.8</td><td style="border-right: 1px solid var(--border-color);">0.5</td>
                                    <td>105500.00</td><td>80800.00</td><td>3100.00</td><td>Sector B-3</td><td>0.0</td><td>0.0</td><td style="border-right: 1px solid var(--border-color);">0.0</td>
                                    <td style="display: flex; gap: 8px; justify-content: center; position: sticky; right: 0; background: #fff; z-index: 10; box-shadow: -2px 0 5px rgba(0,0,0,0.05);">
                                        <button class="btn btn-outline" onclick="window.mockAction('view', 'RC-2026-006')" style="padding: 6px; font-size: 16px; border-radius: 6px;" title="Ver Detalles"><i class="ri-eye-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('edit', 'RC-2026-006')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--primary-color); border-color: var(--primary-color);" title="Editar"><i class="ri-edit-line"></i></button>
                                        <button class="btn btn-outline" onclick="window.mockAction('delete', 'RC-2026-006')" style="padding: 6px; font-size: 16px; border-radius: 6px; color: var(--danger); border-color: var(--danger);" title="Eliminar"><i class="ri-delete-bin-line"></i></button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                `
            },
            'form-riesgo-corporativo': {
                title: 'Nuevo: Riesgo Corporativo',
                subheading: 'Complete el formulario detallado de riesgo.',
                parent: 'Riesgo Corporativo',
                headerButton: { target: 'list-riesgo-corporativo', text: 'Volver al Historial', icon: 'ri-arrow-left-line', outline: true },
                html: `
                    <form id="form-riesgo-corporativo" class="fade-in">
                        <div class="form-grid">
                            
                            <!-- 1. Información General -->
                            <h3 class="full-width" style="margin-top: 10px; border-bottom: 2px solid var(--primary-color); padding-bottom: 5px; color: var(--primary-color); text-align: left;">1- Información General</h3>
                            
                            <div class="form-group"><label for="division">División</label><input type="text" id="division" value="${globalState.usuarios[0].division}" readonly style="background-color: #f1f3f8;"></div>
                            <div class="form-group"><label for="periodo">Periodo</label><select id="periodo" required></select></div>
                            <div class="form-group"><label for="fase">Fase</label>
                                <select id="fase" required>
                                    <option value="">Seleccione Fase</option>
                                    ${globalState.fases.map(f => `<option value="${f}">${f}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group"><label for="sector">Sector</label>
                                <select id="sector" required>
                                    <option value="">Seleccione Sector</option>
                                    ${globalState.sectores.map(s => `<option value="${s}">${s}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group"><label for="fecha">Fecha</label><input type="date" id="fecha" required></div>
                            <div class="form-group"><label for="id_registro">ID</label><input type="text" id="id_registro" value="RC-AUTO-001" readonly style="background-color: #f1f3f8;"></div>

                            <!-- 2. Evidencia -->
                            <h3 class="full-width" style="margin-top: 20px; border-bottom: 2px solid var(--primary-color); padding-bottom: 5px; color: var(--primary-color); text-align: left;">2- Evidencia</h3>
                            
                            <div class="form-group"><label for="foto_pre">Fotografía Pre</label><input type="file" id="foto_pre" accept="image/*"></div>
                            <div class="form-group"><label for="foto_post">Fotografía Post</label><input type="file" id="foto_post" accept="image/*"></div>
                            <div class="form-group full-width"><label for="grafico">Gráfico Desplazamiento vs Tiempo</label><input type="file" id="grafico" accept="image/*"></div>
                            <div class="form-group full-width"><label for="causa">Causa</label><textarea id="causa" required></textarea></div>

                            <!-- 3. Estado de Alerta -->
                            <h3 class="full-width" style="margin-top: 20px; border-bottom: 2px solid var(--primary-color); padding-bottom: 5px; color: var(--primary-color); text-align: left;">3- Estado de Alerta</h3>

                            <div class="form-group" style="display: flex; align-items: center; gap: 10px; padding-top: 15px;">
                                <input type="checkbox" id="alertado" style="width: 20px; height: 20px; cursor: pointer;">
                                <label for="alertado" style="margin-bottom: 0; cursor: pointer;">Alertado</label>
                            </div>
                            <div class="form-group"><label for="nivel_alerta">Nivel de Alerta</label>
                                <select id="nivel_alerta" disabled style="background-color: #f1f3f8;">
                                    <option value="No Alertado">No Alertado</option>
                                    <option value="Verde">🟢 Verde</option>
                                    <option value="Amarillo">🟡 Amarillo</option>
                                    <option value="Naranja">🟠 Naranja</option>
                                    <option value="Rojo">🔴 Rojo</option>
                                </select>
                            </div>
                            <!-- Desplazamiento and Coordinates merged into Alerta based on logical grouping, or Impacto -->
                            <div class="form-group"><label for="vel_desplazamiento">Vel. Desplazamiento (cm/día)</label><input type="number" id="vel_desplazamiento" readonly placeholder="Autocompleta de Databricks" style="background-color: #f1f3f8;"></div>
                            <div class="form-group"><label for="tiempo_activacion">Tiempo de Activación (hrs)</label><input type="number" step="0.1" id="tiempo_activacion" required></div>
                            <div class="form-group"><label for="despl_acumulado">Desplazamiento Acum. (mm)</label><input type="number" step="0.1" id="despl_acumulado" required></div>
                            <div class="form-group"><label for="vel_real">Velocidad Real</label><input type="number" step="0.1" id="vel_real" required></div>

                            <!-- 4. Impacto de Inestabilidad -->
                            <h3 class="full-width" style="margin-top: 20px; border-bottom: 2px solid var(--primary-color); padding-bottom: 5px; color: var(--primary-color); text-align: left;">4- Impacto de Inestabilidad</h3>

                            <div class="form-group"><label for="coord_este">Coordenadas Este</label><input type="number" step="0.01" id="coord_este" required></div>
                            <div class="form-group"><label for="coord_norte">Coordenadas Norte</label><input type="number" step="0.01" id="coord_norte" required></div>
                            <div class="form-group"><label for="coord_cota">Coordenadas Cota Real</label><input type="number" step="0.01" id="coord_cota" required></div>
                            <div class="form-group"><label for="ubicacion_geo">Ubicación Geométrica (m)</label><input type="number" step="0.01" id="ubicacion_geo" required></div>

                            <div class="form-group"><label for="impacto_vol">Impacto Inestabilidad: Volumen (m3)</label><input type="number" step="0.01" id="impacto_vol" required></div>
                            <div class="form-group"><label for="impacto_alt">Impacto Inestabilidad: Altura (m)</label><input type="number" step="0.01" id="impacto_alt" required></div>
                            <div class="form-group full-width"><label for="impacto_long">Impacto Inestabilidad: Longitud (m)</label><input type="number" step="0.01" id="impacto_long" required></div>
                            
                            <!-- 5. Mitigación y Desprendimiento -->
                            <h3 class="full-width" style="margin-top: 20px; border-bottom: 2px solid var(--primary-color); padding-bottom: 5px; color: var(--primary-color); text-align: left;">5- Mitigación y Desprendimiento</h3>

                            <div class="form-group full-width"><label for="medidas_control">Medidas de Control</label><textarea id="medidas_control" required></textarea></div>
                            <div class="form-group full-width"><label for="medidas_mitigacion">Medidas de Mitigación</label><textarea id="medidas_mitigacion" required></textarea></div>
                            <div class="form-group"><label for="porc_mitigacion">% Cumplimiento Mitigación</label><input type="number" min="0" max="100" id="porc_mitigacion" required></div>
                            
                            <div class="form-group" style="display: flex; align-items: center; gap: 10px; padding-top: 15px;">
                                <input type="checkbox" id="produjo_desprendimiento" style="width: 20px; height: 20px; cursor: pointer;">
                                <label for="produjo_desprendimiento" style="margin-bottom: 0; cursor: pointer;">Produjo Desprendimiento</label>
                            </div>
                            <div class="form-group"><label for="toneladas">Toneladas</label><input type="number" step="0.01" id="toneladas" disabled style="background-color: #f1f3f8;"></div>

                            <div class="form-group full-width"><label for="comentarios_databricks">Comentarios variables claves</label><textarea id="comentarios_databricks" readonly placeholder="Autocompleta de Databricks" style="background-color: #f1f3f8;"></textarea></div>

                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-outline nav-route" data-target="list-riesgo-corporativo">Cancelar</button>
                            <button type="submit" class="btn btn-primary"><i class="ri-shield-check-line"></i> Guardar Riesgo Corporativo</button>
                        </div>
                    </form>
                `
            }
        };
    }

    function loadView(target) {
        const vDictionary = getViews();
        const view = vDictionary[target];
        if (!view) return;

        // Update Sidebar
        const menuTarget = target.startsWith('form-') ? target.replace('form-', 'list-') : target;
        navLinks.forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-link[data-target="${menuTarget}"]`);
        if (activeLink) activeLink.classList.add('active');

        // Update Headers
        contentHeading.textContent = view.title;
        contentSubheading.textContent = view.subheading;
        currentPageTitle.textContent = view.title;
        breadcrumbParent.textContent = view.parent;

        // Render Action Button
        if (view.headerButton) {
            const btnClass = view.headerButton.outline ? 'btn-outline btn-sm' : 'btn-header-add';
            const icon = view.headerButton.icon || 'ri-add-line';
            headerActions.innerHTML = `<button class="${btnClass} nav-route" data-target="${view.headerButton.target}"><i class="${icon}"></i> ${view.headerButton.text}</button>`;
        } else {
            headerActions.innerHTML = '';
        }

        // Render HTML
        formContainer.innerHTML = view.html;
        attachRouteEvents();

        // Specific View Logic
        if (target === 'config') {
            setupConfigLogic();
        } else if (target === 'form-riesgo-corporativo') {
            setupRiesgoCorporativoLogic();
        }

        // Generic Form Submit
        if (target.startsWith('form-') && target !== 'form-riesgo-corporativo') {
            const currentForm = formContainer.querySelector('form');
            if (currentForm) {
                const dateInputs = currentForm.querySelectorAll('input[type="date"]');
                const today = new Date().toISOString().split('T')[0];
                dateInputs.forEach(input => input.value = today);

                currentForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    showToast(`Registro guardado exitosamente.`);
                    setTimeout(() => loadView(target.replace('form-', 'list-')), 500);
                });
            }
        }
    }

    function setupConfigLogic() {
        const btnAddFase = document.getElementById('btn-add-fase');
        const inputFase = document.getElementById('nueva_fase');
        const listaFases = document.getElementById('lista-fases');

        btnAddFase.addEventListener('click', () => {
            if (inputFase.value.trim()) {
                globalState.fases.push(inputFase.value.trim());
                listaFases.innerHTML += `<li>${inputFase.value.trim()}</li>`;
                inputFase.value = '';
                showToast("Fase agregada con éxito.");
            }
        });

        const btnAddSector = document.getElementById('btn-add-sector');
        const inputSector = document.getElementById('nuevo_sector');
        const listaSectores = document.getElementById('lista-sectores');

        btnAddSector.addEventListener('click', () => {
            if (inputSector.value.trim()) {
                globalState.sectores.push(inputSector.value.trim());
                listaSectores.innerHTML += `<li>${inputSector.value.trim()}</li>`;
                inputSector.value = '';
                showToast("Sector agregado con éxito.");
            }
        });

        const formAddUser = document.getElementById('form-add-user');
        formAddUser.addEventListener('submit', (e) => {
            e.preventDefault();
            const nNombre = document.getElementById('nuevo_usr_nombre').value;
            const nRol = document.getElementById('nuevo_usr_rol').value;
            const nDivision = document.getElementById('nuevo_usr_division').value;
            
            const newUser = {
                id: globalState.usuarios.length + 1,
                nombre: nNombre,
                rol: nRol,
                division: nDivision
            };
            globalState.usuarios.push(newUser);
            showToast("Usuario creado.");
            loadView('config'); // refresh view
        });
    }

    function setupRiesgoCorporativoLogic() {
        // 1. Periodo Logic
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();
        const currentDay = currentDate.getDate();
        const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        
        const periodoSelect = document.getElementById('periodo');
        if (periodoSelect) {
            periodoSelect.innerHTML = '';
            const currentPeriodOption = document.createElement('option');
            currentPeriodOption.value = `${monthNames[currentMonth]}-${currentYear}`;
            currentPeriodOption.textContent = `${monthNames[currentMonth]}-${currentYear}`;
            periodoSelect.appendChild(currentPeriodOption);

            if (currentDay >= 1 && currentDay <= 5) {
                let prevMonth = currentMonth - 1;
                let prevYear = currentYear;
                if (prevMonth < 0) {
                    prevMonth = 11;
                    prevYear -= 1;
                }
                const prevPeriodOption = document.createElement('option');
                prevPeriodOption.value = `${monthNames[prevMonth]}-${prevYear}`;
                prevPeriodOption.textContent = `${monthNames[prevMonth]}-${prevYear}`;
                periodoSelect.insertBefore(prevPeriodOption, currentPeriodOption);
            }
        }

        // Setup Date
        const dateInput = document.getElementById('fecha');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // 2. Alertado Logic
        const alertadoCheck = document.getElementById('alertado');
        const nivelAlerta = document.getElementById('nivel_alerta');
        if (alertadoCheck && nivelAlerta) {
            alertadoCheck.addEventListener('change', (e) => {
                if (e.target.checked) {
                    nivelAlerta.disabled = false;
                    nivelAlerta.style.backgroundColor = 'transparent';
                    nivelAlerta.value = 'Verde';
                } else {
                    nivelAlerta.disabled = true;
                    nivelAlerta.style.backgroundColor = '#f1f3f8';
                    nivelAlerta.value = 'No Alertado';
                }
            });
        }

        // 3. Produjo Desprendimiento Logic
        const desprendimientoCheck = document.getElementById('produjo_desprendimiento');
        const toneladasInput = document.getElementById('toneladas');
        if (desprendimientoCheck && toneladasInput) {
            desprendimientoCheck.addEventListener('change', (e) => {
                if (e.target.checked) {
                    toneladasInput.disabled = false;
                    toneladasInput.style.backgroundColor = 'transparent';
                    toneladasInput.required = true;
                } else {
                    toneladasInput.disabled = true;
                    toneladasInput.style.backgroundColor = '#f1f3f8';
                    toneladasInput.required = false;
                    toneladasInput.value = '';
                }
            });
        }

        // 4. Sector / Databricks Mock Logic
        const sectorSelect = document.getElementById('sector');
        const velDesplazamiento = document.getElementById('vel_desplazamiento');
        const comentariosDatabricks = document.getElementById('comentarios_databricks');
        
        sectorSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val) {
                velDesplazamiento.value = (Math.random() * 10).toFixed(2);
                comentariosDatabricks.value = 'Datos sincronizados desde Databricks para ' + val;
            } else {
                velDesplazamiento.value = '';
                comentariosDatabricks.value = '';
            }
        });

        // 5. Submit Form / Rename Files Simulation
        const form = document.getElementById('form-riesgo-corporativo');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const idRegistro = document.getElementById('id_registro').value;
            const fotoPre = document.getElementById('foto_pre').files[0];
            const fotoPost = document.getElementById('foto_post').files[0];
            const grafico = document.getElementById('grafico').files[0];

            let renameLogs = [];
            if (fotoPre) renameLogs.push(`- ${idRegistro}_foto_pre.${fotoPre.name.split('.').pop()}`);
            if (fotoPost) renameLogs.push(`- ${idRegistro}_foto_post.${fotoPost.name.split('.').pop()}`);
            if (grafico) renameLogs.push(`- ${idRegistro}_grafico.${grafico.name.split('.').pop()}`);

            let toastMsg = `Registro ${idRegistro} guardado exitosamente.`;
            if (renameLogs.length > 0) {
                toastMsg += `<br><small>Archivos renombrados:<br>${renameLogs.join('<br>')}</small>`;
            }

            showToast(toastMsg, 5000); // 5 sec duration
            setTimeout(() => loadView('list-riesgo-corporativo'), 1500);
        });
    }

    function attachRouteEvents() {
        const routes = document.querySelectorAll('.nav-route');
        routes.forEach(route => route.replaceWith(route.cloneNode(true)));
        document.querySelectorAll('.nav-route').forEach(route => {
            route.addEventListener('click', (e) => {
                e.preventDefault();
                loadView(route.getAttribute('data-target'));
            });
        });
    }

    function showToast(message, duration = 3000) {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="ri-checkbox-circle-fill" style="font-size: 24px;"></i> <span style="line-height: 1.4;">${message}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.transform = 'translateX(120%)';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // Sidebar navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            if (target) {
                loadView(target);
            }
        });
    });

    
    // Mock Actions
    window.mockAction = function(action, id) {
        if (action === 'delete') {
            if(confirm('¿Está seguro de eliminar el registro ' + id + '?')) {
                showToast('Registro ' + id + ' eliminado exitosamente.', 3000);
            }
        } else if (action === 'edit' || action === 'view') {
            const verb = action === 'edit' ? 'Edición' : 'Visualización';
            showToast('Modo ' + verb + ' activado para el registro ' + id, 3000);
            loadView('form-riesgo-corporativo');
            setTimeout(() => {
                const idInput = document.getElementById('id_registro');
                if (idInput) idInput.value = id;
            }, 50);
        }
    };

    // Init
    loadView('home');
});
