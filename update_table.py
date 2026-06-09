import re

def main():
    with open('C:/Proyectos/FormularioWeb/js/app.js', 'r', encoding='utf-8') as f:
        content = f.read()

    new_list_html = """
            // --- RIESGO CORPORATIVO ---
            'list-riesgo-corporativo': {
                title: 'Historial: Riesgos',
                subheading: 'Listado de riesgos operativos y corporativos detectados.',
                parent: 'Riesgo Corporativo',
                headerButton: { target: 'form-riesgo-corporativo', text: 'Nuevo Registro' },
                html: `
                    <div class="table-responsive fade-in" style="overflow-x: auto; padding-bottom: 20px;">
                        <table class="data-table" style="min-width: 2800px; white-space: nowrap;">
                            <thead>
                                <tr style="background-color: var(--secondary-color);">
                                    <th colspan="6" style="text-align: center; border-right: 1px solid var(--border-color);">1. Información General</th>
                                    <th colspan="4" style="text-align: center; border-right: 1px solid var(--border-color);">2. Evidencia</th>
                                    <th colspan="6" style="text-align: center; border-right: 1px solid var(--border-color);">3. Estado de Alerta</th>
                                    <th colspan="7" style="text-align: center; border-right: 1px solid var(--border-color);">4. Impacto de Inestabilidad</th>
                                    <th style="text-align: center; position: sticky; right: 0; background: var(--secondary-color); z-index: 10;">Acciones</th>
                                </tr>
                                <tr>
                                    <!-- S1 -->
                                    <th>ID</th><th>Fecha</th><th>División</th><th>Periodo</th><th>Fase</th><th style="border-right: 1px solid var(--border-color);">Sector</th>
                                    <!-- S2 -->
                                    <th>Foto Pre</th><th>Foto Post</th><th>Gráfico</th><th style="border-right: 1px solid var(--border-color);">Causa</th>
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
                                    <td><i class="ri-image-line" style="color: var(--primary-color);"></i></td><td><i class="ri-image-line" style="color: var(--primary-color);"></i></td><td><i class="ri-bar-chart-line" style="color: var(--primary-color);"></i></td><td style="border-right: 1px solid var(--border-color);">Infiltración de agua</td>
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
                                    <td><i class="ri-image-line" style="color: var(--primary-color);"></i></td><td>No</td><td>No</td><td style="border-right: 1px solid var(--border-color);">Falla geológica menor</td>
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
                                    <td>No</td><td>No</td><td><i class="ri-bar-chart-line" style="color: var(--primary-color);"></i></td><td style="border-right: 1px solid var(--border-color);">Sismicidad inducida</td>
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
                                    <td>No</td><td>No</td><td>No</td><td style="border-right: 1px solid var(--border-color);">Revisión de rutina</td>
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
                                    <td><i class="ri-image-line" style="color: var(--primary-color);"></i></td><td>No</td><td>No</td><td style="border-right: 1px solid var(--border-color);">Asentamiento leve</td>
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
                                    <td>No</td><td>No</td><td>No</td><td style="border-right: 1px solid var(--border-color);">Falso positivo</td>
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
"""

    pattern = re.compile(r"// --- RIESGO CORPORATIVO ---.*?\},(\s+'form-riesgo-corporativo')", re.DOTALL)
    content = pattern.sub(new_list_html.strip() + r"\1", content)

    # Add mockAction to global scope
    if "window.mockAction =" not in content:
        mock_action_js = """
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
"""
        content = content.replace("// Init", mock_action_js + "\n    // Init")

    with open('C:/Proyectos/FormularioWeb/js/app.js', 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == '__main__':
    main()
