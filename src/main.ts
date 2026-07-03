import { bootstrapApplication } from '@angular/platform-browser';
import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Producto {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
  stockMinimo: number;
  fechaCompra: string | null;
  fechaVencimiento: string | null;
  prioridadBajoStock: boolean;
  sinRotacion: boolean;
  palabras: string[];
}

interface ItemVenta {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

interface Venta {
  id: number;
  items: ItemVenta[];
  total: number;
  hora: string;
}

interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
}

interface Alerta {
  tipo: string;
  icono: string;
  mensaje: string;
  porque: string;
  impacto: string;
  accion: string;
}

interface Recomendacion {
  icono: string;
  texto: string;
  motivo: string;
  impacto: string;
  accion: string;
}

interface FilaVenta {
  producto: string;
  productoId: string;
  cantidad: number;
  precio: number;
  hora: string;
}

interface MensajeChat {
  de: 'bot' | 'usuario';
  texto: string;
  opciones?: string[];
}

type Seccion = 'inicio' | 'venta' | 'mercaderia' | 'gasto' | 'inventario' | 'cuenta' | 'alertas';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="telefono">
    <div class="header">
      <div class="header-fila" *ngIf="seccion!=='inicio'">
        <span class="titulo-app">🛒 BodeYa</span>
        <button class="btn-guia" (click)="toggleGuia()">Guía</button>
      </div>
      <h1 class="titulo-seccion" *ngIf="seccion!=='inicio'">{{ tituloSeccion() }}</h1>

      <div class="header-fila header-inicio-fila" *ngIf="seccion==='inicio'">
        <span class="titulo-app-grande">🛒 BodeYa</span>
        <button class="btn-guia btn-guia-abs" (click)="toggleGuia()">Guía</button>
      </div>
    </div>

    <div class="guia-panel" *ngIf="guiaAbierta">
      <div class="guia-header">
        <strong>Guía del entrevistador</strong>
        <button class="btn-cerrar-guia" (click)="toggleGuia()">Cerrar</button>
      </div>
      <p class="guia-texto">Pide al bodeguero que registre estas ventas en "Registrar Venta", como si fuera un momento de alta demanda:</p>
      <ol class="guia-lista">
        <li *ngFor="let v of ventasPrueba">{{ v }}</li>
      </ol>
    </div>

    <div class="contenido">

      <ng-container *ngIf="seccion==='inicio'">
        <div class="grid-inicio">
          <button class="tarjeta-inicio tarjeta-inicio-destacada tarjeta-inicio-verde" (click)="cambiarSeccion('venta')">
            <span class="inicio-icono-circulo inicio-icono-destacado">💬</span>
            <span class="inicio-label inicio-label-destacado">Registrar venta</span>
          </button>
          <button class="tarjeta-inicio tarjeta-inicio-destacada tarjeta-inicio-amarilla" (click)="cambiarSeccion('mercaderia')">
            <span class="inicio-icono-circulo inicio-icono-destacado-oscuro">📦</span>
            <span class="inicio-label inicio-label-destacado-oscura">Ingresar mercadería</span>
          </button>
          <button class="tarjeta-inicio" (click)="cambiarSeccion('gasto')">
            <span class="inicio-icono-circulo">💸</span>
            <span class="inicio-label">Registrar gasto</span>
          </button>
          <button class="tarjeta-inicio" (click)="cambiarSeccion('inventario')">
            <span class="inicio-icono-circulo">📋</span>
            <span class="inicio-label">Revisar inventario</span>
          </button>
          <button class="tarjeta-inicio" (click)="cambiarSeccion('cuenta')">
            <span class="inicio-icono-circulo">🧾</span>
            <span class="inicio-label">Estado de cuenta</span>
          </button>
          <button class="tarjeta-inicio" (click)="cambiarSeccion('alertas')">
            <span class="inicio-icono-circulo">🔔</span>
            <span class="inicio-label">Ver alertas</span>
            <span class="badge-inicio" *ngIf="alertas.length">{{ alertas.length }}</span>
          </button>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='venta'">
        <div class="chat-caja">
          <div class="chat-header-mini">
            <span class="punto-verde"></span>
            <span>BodeYa — en línea</span>
          </div>
          <div class="chat-mensajes" #chatScroll>
            <div *ngFor="let m of chatMensajes" [class]="m.de==='bot' ? 'burbuja burbuja-bot' : 'burbuja burbuja-usuario'">
              <div class="burbuja-texto">{{ m.texto }}</div>
              <div class="chip-opciones" *ngIf="m.opciones && m.de==='bot'">
                <button class="chip" *ngFor="let o of m.opciones" (click)="enviarMensaje(o)">{{ o }}</button>
              </div>
            </div>
          </div>
          <div class="chat-input-fila">
            <button class="btn-adjuntar" (click)="abrirEscaner('venta')">📷</button>
            <input type="text" class="input-chat" placeholder="Escribe tu venta, ej: 2 Coca-Cola, 1 pan" [(ngModel)]="chatInput" (keyup.enter)="enviarMensaje()">
            <button class="btn-enviar" (click)="enviarMensaje()">➤</button>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='mercaderia'">
        <div class="tarjeta-info">
          Aquí sumas mercadería a tu inventario: repones un producto que ya tienes o agregas uno nuevo que no vendías antes.
        </div>

        <button class="btn-pill btn-pill-amarillo btn-ancho" (click)="abrirEscaner('mercaderia')">📷 Escanear código para reponer</button>

        <div class="tabs-mercaderia">
          <button class="tab" [class.tab-activo]="!mercModoNuevo" (click)="mercModoNuevo=false">Producto existente</button>
          <button class="tab" [class.tab-activo]="mercModoNuevo" (click)="mercModoNuevo=true">Producto nuevo</button>
        </div>

        <div class="tarjeta-form" *ngIf="!mercModoNuevo">
          <div class="campo">
            <label>Producto</label>
            <select [(ngModel)]="mercProductoId">
              <option value="">Selecciona un producto</option>
              <option *ngFor="let p of productos" [value]="p.id">{{ p.nombre }} (tienes {{ p.stock }})</option>
            </select>
          </div>
          <div class="campo">
            <label>¿Cuántas unidades llegaron?</label>
            <input type="number" min="1" [(ngModel)]="mercCantidad">
          </div>
          <p class="texto-ayuda" *ngIf="mercProductoId">Esto sumará {{ mercCantidad }} unidades a tu stock actual.</p>
          <button class="boton-principal" (click)="confirmarMercaderiaExistente()" [disabled]="!mercProductoId || mercCantidad<1">Sumar al stock</button>
        </div>

        <div class="tarjeta-form" *ngIf="mercModoNuevo">
          <div class="campo">
            <label>Nombre del producto</label>
            <input type="text" placeholder="Ej: Chicle Trident" [(ngModel)]="nuevoNombre">
          </div>
          <div class="campo">
            <label>Precio de venta (S/)</label>
            <input type="number" min="0" step="0.10" [(ngModel)]="nuevoPrecio">
          </div>
          <div class="campo">
            <label>Cantidad inicial</label>
            <input type="number" min="0" [(ngModel)]="nuevoStockInicial">
          </div>
          <button class="boton-principal" (click)="crearProductoNuevo()" [disabled]="!nuevoNombre.trim() || nuevoPrecio<=0">Agregar producto</button>
        </div>

        <div class="recomendaciones-titulo">RECOMENDACIONES PARA TI</div>
        <div class="tarjeta-recomendaciones">
          <div class="recomendacion-fila" *ngFor="let r of recomendaciones" (click)="verDetalleRecomendacion(r)">
            <span class="recomendacion-icono">{{ r.icono }}</span>
            <span class="recomendacion-texto">{{ r.texto }}</span>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='gasto'">
        <div class="tarjeta-form">
          <div class="campo">
            <label>¿En qué gastaste?</label>
            <input type="text" placeholder="Ej: bolsas, transporte, luz" [(ngModel)]="gastoDescripcion">
          </div>
          <div class="campo">
            <label>Monto</label>
            <input type="number" min="0" step="0.10" [(ngModel)]="gastoMonto">
          </div>
          <button class="boton-principal" (click)="confirmarGasto()" [disabled]="!gastoDescripcion.trim() || gastoMonto<=0">Guardar gasto</button>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='inventario'">
        <div class="lista-productos">
          <div class="producto-fila" *ngFor="let p of productos" (click)="abrirDetalleProducto(p)">
            <div class="producto-info">
              <div class="producto-nombre">{{ p.nombre }}</div>
              <div class="producto-sub">Mínimo: {{ p.stockMinimo }}</div>
            </div>
            <div class="producto-derecha">
              <span [class]="esBajoStock(p) ? 'stock-badge stock-badge-alerta' : 'stock-badge'">{{ p.stock }}</span>
              <button class="btn-editar" (click)="abrirEdicionRapida(p, $event)">✏️</button>
            </div>
          </div>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='cuenta'">
        <div class="tarjeta-cuenta-fila">
          <span class="icono-circulo">📊</span>
          <div class="cuenta-info">
            <div class="cuenta-label">Ventas registradas</div>
          </div>
          <div class="cuenta-valor">S/ {{ datosPeriodoActual.ventas.toFixed(0) }}</div>
        </div>
        <div class="tarjeta-cuenta-fila">
          <span class="icono-circulo">💸</span>
          <div class="cuenta-info">
            <div class="cuenta-label">Gastos realizados</div>
          </div>
          <div class="cuenta-valor negativo">- S/ {{ datosPeriodoActual.gastos.toFixed(0) }}</div>
        </div>
        <div class="tarjeta-cuenta-fila">
          <span class="icono-circulo">⚖️</span>
          <div class="cuenta-info">
            <div class="cuenta-label">Ingresos</div>
          </div>
          <div class="cuenta-valor" [class.negativo]="ingresosPeriodo<0">S/ {{ ingresosPeriodo.toFixed(0) }}</div>
        </div>

        <div class="tabs-cuenta">
          <button class="tab" [class.tab-activo]="filtroCuenta==='dia'" (click)="cambiarFiltroCuenta('dia')">Día</button>
          <button class="tab" [class.tab-activo]="filtroCuenta==='semana'" (click)="cambiarFiltroCuenta('semana')">Semana</button>
          <button class="tab" [class.tab-activo]="filtroCuenta==='mes'" (click)="cambiarFiltroCuenta('mes')">Mes</button>
          <button class="tab" [class.tab-activo]="filtroCuenta==='anio'" (click)="cambiarFiltroCuenta('anio')">Año</button>
        </div>

        <div class="tarjeta-tabla-ventas">
          <div class="fila-tabla fila-tabla-header">
            <span class="col-producto">Producto</span>
            <span class="col-cantidad">Cant.</span>
            <span class="col-precio">Precio</span>
          </div>
          <div class="fila-tabla" *ngFor="let f of datosPeriodoActual.filas" (click)="verDetalleFila(f)">
            <span class="col-producto">{{ f.producto }}</span>
            <span class="col-cantidad">{{ f.cantidad }}</span>
            <span class="col-precio">S/ {{ f.precio.toFixed(2) }}</span>
          </div>
          <p class="vacio" *ngIf="!datosPeriodoActual.filas.length">Aún no hay ventas registradas en este periodo.</p>
        </div>
      </ng-container>

      <ng-container *ngIf="seccion==='alertas'">
        <div class="lista-alertas">
          <div class="alerta-fila" *ngFor="let a of alertas" (click)="verDetalleAlerta(a)">
            <span class="alerta-icono">{{ a.icono }}</span>
            <span class="alerta-texto">{{ a.mensaje }}</span>
            <span class="alerta-flecha">›</span>
          </div>
          <p class="vacio" *ngIf="!alertas.length">No tienes alertas por ahora. 🎉</p>
        </div>
      </ng-container>

    </div>

    <div class="nav-inferior">
      <button [class.activo]="seccion==='venta'" (click)="cambiarSeccion('venta')">
        <span class="icono">💬</span><span class="etiqueta">Venta</span>
      </button>
      <button [class.activo]="seccion==='mercaderia'" (click)="cambiarSeccion('mercaderia')">
        <span class="icono">📦</span><span class="etiqueta">Mercadería</span>
      </button>
      <button [class.activo]="seccion==='gasto'" (click)="cambiarSeccion('gasto')">
        <span class="icono">💸</span><span class="etiqueta">Gasto</span>
      </button>
      <div class="nav-centro">
        <button class="nav-home" [class.activo]="seccion==='inicio'" (click)="cambiarSeccion('inicio')">🏠</button>
      </div>
      <button [class.activo]="seccion==='inventario'" (click)="cambiarSeccion('inventario')">
        <span class="icono">📋</span><span class="etiqueta">Inventario</span>
      </button>
      <button [class.activo]="seccion==='cuenta'" (click)="cambiarSeccion('cuenta')">
        <span class="icono">🧾</span><span class="etiqueta">Cuenta</span>
      </button>
      <button [class.activo]="seccion==='alertas'" (click)="cambiarSeccion('alertas')">
        <span class="icono">🔔</span><span class="etiqueta">Alertas</span>
        <span class="badge-nav" *ngIf="alertas.length">{{ alertas.length }}</span>
      </button>
    </div>

    <div class="overlay" *ngIf="alertaSeleccionada || productoDetalle || productoEdicionRapida || escaneoAbierto || recomendacionSeleccionada || filaSeleccionada" (click)="cerrarTodosLosModales()">
      <div class="panel" (click)="$event.stopPropagation()">

        <ng-container *ngIf="escaneoAbierto">
          <h3>Escanear código de barras</h3>
          <div class="marco-escaneo">
            <div class="linea-escaneo" *ngIf="!escaneoProductoDetectado"></div>
            <p class="texto-escaneo" *ngIf="escaneoEscaneando">Detectando producto...</p>
            <p class="texto-escaneo" *ngIf="!escaneoEscaneando && !escaneoProductoDetectado">Toca un producto para simular el escaneo</p>
            <p class="texto-escaneo texto-escaneo-ok" *ngIf="escaneoProductoDetectado">✅ {{ escaneoProductoDetectado.nombre }}</p>
          </div>

          <div class="grid-escaneo" *ngIf="!escaneoEscaneando && !escaneoProductoDetectado">
            <button class="chip-producto" *ngFor="let p of productos" (click)="simularDeteccion(p)">{{ p.nombre }}</button>
          </div>

          <div class="campo" *ngIf="escaneoProductoDetectado">
            <label>Cantidad</label>
            <input type="number" min="1" [(ngModel)]="escaneoCantidad">
          </div>

          <div class="acciones-form" *ngIf="escaneoProductoDetectado">
            <button class="boton-principal" (click)="confirmarEscaneo()">Agregar</button>
            <button class="boton-texto" (click)="cerrarTodosLosModales()">Cancelar</button>
          </div>
          <button class="boton-texto" *ngIf="!escaneoProductoDetectado" (click)="cerrarTodosLosModales()">Cancelar</button>
        </ng-container>

        <ng-container *ngIf="productoEdicionRapida as p">
          <h3>Editar stock</h3>
          <p class="producto-nombre-modal">{{ p.nombre }}</p>
          <div class="campo">
            <label>Cantidad</label>
            <input type="number" min="0" [(ngModel)]="cantidadEdicionRapida">
          </div>
          <div class="acciones-form">
            <button class="boton-principal" (click)="guardarEdicionRapida()">Guardar</button>
            <button class="boton-texto" (click)="cerrarTodosLosModales()">Cancelar</button>
          </div>
        </ng-container>

        <ng-container *ngIf="productoDetalle as p">
          <h3>{{ p.nombre }}</h3>
          <p class="producto-sub">Stock actual: {{ p.stock }} unidades</p>
          <div class="campo">
            <label>Precio de venta (S/)</label>
            <input type="number" min="0" step="0.10" [(ngModel)]="detalleDraft.precio">
          </div>
          <div class="campo">
            <label>Stock mínimo</label>
            <input type="number" min="0" [(ngModel)]="detalleDraft.stockMinimo">
          </div>
          <div class="campo">
            <label>Fecha de compra</label>
            <input type="text" placeholder="dd/mm/aaaa" [(ngModel)]="detalleDraft.fechaCompra">
          </div>
          <div class="campo">
            <label>Fecha de vencimiento</label>
            <input type="text" placeholder="dd/mm/aaaa (opcional)" [(ngModel)]="detalleDraft.fechaVencimiento">
          </div>
          <div class="acciones-form">
            <button class="boton-principal" (click)="guardarDetalleProducto()">Guardar cambios</button>
            <button class="boton-texto" (click)="cerrarTodosLosModales()">Cerrar</button>
          </div>
        </ng-container>

        <ng-container *ngIf="alertaSeleccionada as a">
          <h3>{{ a.icono }} {{ a.mensaje }}</h3>
          <p><strong>¿Por qué aparece?</strong><br>{{ a.porque }}</p>
          <p><strong>¿Qué impacto tiene?</strong><br>{{ a.impacto }}</p>
          <p><strong>¿Qué acción conviene tomar?</strong><br>{{ a.accion }}</p>
          <button class="boton-principal" (click)="cerrarTodosLosModales()">Cerrar</button>
        </ng-container>

        <ng-container *ngIf="recomendacionSeleccionada as r">
          <h3>{{ r.texto }}</h3>
          <p><strong>Motivo:</strong> {{ r.motivo }}</p>
          <p><strong>Impacto esperado:</strong> {{ r.impacto }}</p>
          <p><strong>Acción sugerida:</strong> {{ r.accion }}</p>
          <button class="boton-principal" (click)="cerrarTodosLosModales()">Cerrar</button>
        </ng-container>

        <ng-container *ngIf="filaSeleccionada as f">
          <h3>{{ f.producto }}</h3>
          <p>Cantidad: {{ f.cantidad }}</p>
          <p>Precio: S/ {{ f.precio.toFixed(2) }}</p>
          <p>Hora de registro: {{ f.hora }}</p>
          <p>Stock restante: {{ stockDeProducto(f.productoId) }} unidades</p>
          <button class="boton-principal" (click)="cerrarTodosLosModales()">Cerrar</button>
        </ng-container>

      </div>
    </div>

    <div class="toast" *ngIf="mensajeConfirmacion">{{ mensajeConfirmacion }}</div>
  </div>
  `,
  styles: [`
    :host {
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #222222;
      background: #e5e7eb;
      min-height: 100vh;
      padding: 18px 0;
    }
    * { box-sizing: border-box; }
    .telefono {
      width: 390px;
      max-width: 100vw;
      height: 800px;
      max-height: 92vh;
      margin: 0 auto;
      background: #f7f7f8;
      display: flex;
      flex-direction: column;
      position: relative;
      border-radius: 36px;
      overflow: hidden;
      box-shadow: 0 10px 34px rgba(0,0,0,0.16);
    }
    .header {
      background: #ffffff;
      padding: 14px 18px 12px 18px;
      border-bottom: 1px solid #e5e7eb;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .header-fila {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .titulo-app {
      font-weight: 700;
      font-size: 15px;
      color: #16a34a;
    }
    .btn-guia {
      background: #f7f7f8;
      border: 1px solid #e5e7eb;
      color: #6b7280;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    .header-inicio-fila {
      position: relative;
      justify-content: center;
      margin-bottom: 0;
      padding: 4px 0;
    }
    .titulo-app-grande {
      font-weight: 700;
      font-size: 20px;
      color: #16a34a;
    }
    .btn-guia-abs {
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
    }
    .titulo-seccion {
      font-size: 21px;
      font-weight: 700;
      margin: 0;
      color: #222222;
    }
    .guia-panel {
      background: #fffbea;
      border-bottom: 1px solid #f4c542;
      padding: 12px 18px;
      font-size: 13px;
    }
    .guia-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .btn-cerrar-guia { background: #ffffff; border: 1px solid #f4c542; border-radius: 8px; padding: 2px 10px; font-size: 12px; }
    .guia-texto { margin: 0 0 6px 0; color: #6b7280; }
    .guia-lista { margin: 0; padding-left: 18px; color: #444444; }
    .guia-lista li { margin-bottom: 4px; }
    .contenido {
      flex: 1;
      padding: 16px 16px 26px 16px;
      overflow-y: auto;
    }
    .boton-principal {
      width: 100%;
      background: #22c55e;
      color: #ffffff;
      border: none;
      border-radius: 14px;
      padding: 15px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      min-height: 50px;
      box-shadow: 0 3px 8px rgba(34,197,94,0.28);
    }
    .boton-principal:disabled {
      background: #c9ccd1;
      box-shadow: none;
      cursor: default;
    }
    .boton-texto {
      width: 100%;
      background: transparent;
      border: none;
      color: #6b7280;
      padding: 10px;
      font-size: 14px;
      text-align: center;
      cursor: pointer;
    }
    .btn-pill {
      border-radius: 999px;
      padding: 10px 14px;
      font-size: 12.5px;
      font-weight: 700;
      border: none;
      cursor: pointer;
    }
    .btn-pill-amarillo { background: #f4c542; color: #3a2e00; }
    .btn-pill-borde { background: #ffffff; border: 1.5px solid #22c55e; color: #16a34a; }
    .btn-pill:disabled { opacity: 0.45; cursor: default; }
    .btn-ancho { width: 100%; margin-bottom: 14px; text-align: center; }
    .chat-caja {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 280px;
      background: #ffffff;
      border-radius: 18px;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(0,0,0,0.06);
    }
    .chat-header-mini {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: #16a34a;
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
    }
    .punto-verde {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #d9f99d;
      display: inline-block;
    }
    .chat-mensajes {
      flex: 1;
      overflow-y: auto;
      padding: 12px;
      background: #f7f7f8;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .burbuja { max-width: 84%; display: flex; flex-direction: column; gap: 6px; }
    .burbuja-bot { align-self: flex-start; }
    .burbuja-usuario { align-self: flex-end; }
    .burbuja-texto {
      padding: 10px 13px;
      border-radius: 16px;
      font-size: 13.5px;
      white-space: pre-line;
      line-height: 1.45;
    }
    .burbuja-bot .burbuja-texto {
      background: #ffffff;
      color: #222222;
      border-bottom-left-radius: 4px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.07);
    }
    .burbuja-usuario .burbuja-texto {
      background: #22c55e;
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }
    .chip-opciones { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      background: #ffffff;
      border: 1.5px solid #22c55e;
      color: #16a34a;
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .chat-input-fila {
      display: flex;
      gap: 8px;
      padding: 10px;
      background: #ffffff;
      border-top: 1px solid #e5e7eb;
    }
    .input-chat {
      flex: 1;
      border: 1px solid #e5e7eb;
      background: #f7f7f8;
      border-radius: 22px;
      padding: 11px 16px;
      font-size: 13.5px;
    }
    .btn-enviar {
      background: #22c55e;
      color: #ffffff;
      border: none;
      border-radius: 50%;
      width: 42px;
      height: 42px;
      font-size: 16px;
      cursor: pointer;
    }
    .btn-adjuntar {
      background: transparent;
      border: none;
      font-size: 19px;
      width: 38px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6b7280;
      cursor: pointer;
      flex-shrink: 0;
    }
    .grid-inicio {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .tarjeta-inicio {
      position: relative;
      background: #ffffff;
      border: none;
      border-radius: 16px;
      padding: 22px 10px 18px 10px;
      min-height: 118px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      cursor: pointer;
    }
    .inicio-icono-circulo {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: #eafaf0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
    }
    .inicio-label { font-size: 13px; font-weight: 700; color: #222222; text-align: center; }
    .badge-inicio {
      position: absolute;
      top: 12px;
      right: 14px;
      background: #ef4444;
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      border-radius: 999px;
      padding: 1px 6px;
    }
    .tarjeta-inicio-destacada {
      grid-column: 1 / -1;
      flex-direction: row;
      justify-content: center;
      gap: 14px;
      min-height: 78px;
      padding: 18px 16px;
    }
    .tarjeta-inicio-verde {
      background: #22c55e;
      box-shadow: 0 4px 14px rgba(34,197,94,0.35);
    }
    .tarjeta-inicio-amarilla {
      background: #f4c542;
      box-shadow: 0 4px 14px rgba(244,197,66,0.4);
    }
    .inicio-icono-destacado {
      background: rgba(255,255,255,0.28);
      font-size: 24px;
    }
    .inicio-icono-destacado-oscuro {
      background: rgba(58,46,0,0.14);
      font-size: 24px;
    }
    .inicio-label-destacado {
      color: #ffffff;
      font-size: 16px;
    }
    .inicio-label-destacado-oscura {
      color: #3a2e00;
      font-size: 16px;
    }
    .tarjeta-info {
      background: #eaf3ff;
      border: 1px solid #bfdcff;
      color: #1e4f8f;
      border-radius: 14px;
      padding: 12px 14px;
      font-size: 13px;
      margin-bottom: 12px;
      line-height: 1.4;
    }
    .tabs-mercaderia {
      display: flex;
      background: #eceef1;
      border-radius: 12px;
      padding: 4px;
      margin-bottom: 14px;
    }
    .tab {
      flex: 1;
      background: transparent;
      border: none;
      padding: 9px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 600;
      color: #6b7280;
      cursor: pointer;
    }
    .tab-activo { background: #ffffff; color: #16a34a; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .tarjeta-form {
      background: #ffffff;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    .campo { margin-bottom: 14px; }
    .campo label {
      display: block;
      font-size: 12.5px;
      color: #6b7280;
      margin-bottom: 5px;
      font-weight: 600;
    }
    .campo select, .campo input {
      width: 100%;
      padding: 11px 12px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      font-size: 14px;
      background: #f7f7f8;
    }
    .texto-ayuda {
      font-size: 12px;
      color: #16a34a;
      background: #eafaf0;
      border-radius: 10px;
      padding: 8px 10px;
      margin: -4px 0 12px 0;
    }
    .lista-productos { display: flex; flex-direction: column; gap: 8px; }
    .producto-fila {
      background: #ffffff;
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      cursor: pointer;
    }
    .producto-nombre { font-size: 13.5px; font-weight: 600; }
    .producto-sub { font-size: 11.5px; color: #6b7280; margin-top: 2px; }
    .producto-derecha { display: flex; align-items: center; gap: 8px; }
    .stock-badge {
      background: #eafaf0;
      color: #16a34a;
      font-weight: 700;
      font-size: 13px;
      border-radius: 999px;
      padding: 5px 12px;
      min-width: 30px;
      text-align: center;
    }
    .stock-badge-alerta { background: #fdeaea; color: #ef4444; }
    .btn-editar {
      background: #f7f7f8;
      border: 1px solid #e5e7eb;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      font-size: 13px;
      cursor: pointer;
    }
    .tarjeta-cuenta-fila {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #ffffff;
      border-radius: 14px;
      padding: 14px 16px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      margin-bottom: 10px;
    }
    .icono-circulo {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #f7f7f8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      flex-shrink: 0;
    }
    .cuenta-info { flex: 1; }
    .cuenta-label { font-size: 13px; color: #444444; font-weight: 600; }
    .cuenta-valor { font-size: 15px; font-weight: 700; color: #222222; }
    .cuenta-valor.negativo { color: #ef4444; }
    .tabs-cuenta {
      display: flex;
      background: #eceef1;
      border-radius: 12px;
      padding: 4px;
      margin: 14px 0;
    }
    .tarjeta-tabla-ventas {
      background: #ffffff;
      border-radius: 16px;
      padding: 4px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
    }
    .fila-tabla {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 12px 2px;
      border-bottom: 1px solid #eceef1;
      cursor: pointer;
    }
    .fila-tabla:last-child { border-bottom: none; }
    .fila-tabla-header {
      color: #9ca3af;
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      cursor: default;
    }
    .col-producto {
      flex: 1;
      font-size: 13px;
      font-weight: 600;
      color: #222222;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .col-cantidad { width: 38px; text-align: center; font-size: 13px; color: #444444; }
    .col-precio { width: 66px; text-align: right; font-size: 13px; font-weight: 700; color: #222222; }
    .recomendaciones-titulo {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: #9ca3af;
      margin: 20px 0 8px 4px;
    }
    .tarjeta-recomendaciones {
      background: #ffffff;
      border-radius: 16px;
      padding: 0 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
    }
    .recomendacion-fila {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 2px;
      border-bottom: 1px solid #eceef1;
      cursor: pointer;
    }
    .recomendacion-fila:last-child { border-bottom: none; }
    .recomendacion-icono { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
    .recomendacion-texto { font-size: 13.5px; color: #222222; font-weight: 500; }
    .aviso { text-align: center; font-size: 13px; font-weight: 600; color: #16a34a; margin-top: 12px; }
    .lista-alertas { display: flex; flex-direction: column; gap: 8px; }
    .alerta-fila {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #ffffff;
      border-radius: 14px;
      padding: 13px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      cursor: pointer;
      border-left: 4px solid #ef4444;
    }
    .alerta-icono { font-size: 18px; }
    .alerta-texto { flex: 1; font-size: 13.5px; font-weight: 600; }
    .alerta-flecha { color: #c9ccd1; font-size: 18px; }
    .vacio { color: #9ca3af; font-size: 13.5px; text-align: center; padding: 20px 0; }
    .nav-inferior {
      display: flex;
      background: #ffffff;
      border-top: 1px solid #e5e7eb;
      position: sticky;
      bottom: 0;
      z-index: 10;
      overflow: visible;
    }
    .nav-inferior button {
      flex: 1;
      position: relative;
      background: none;
      border: none;
      padding: 9px 2px 10px 2px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      color: #9ca3af;
      cursor: pointer;
    }
    .nav-inferior button.activo { color: #16a34a; font-weight: 700; }
    .nav-inferior .icono { font-size: 18px; }
    .nav-inferior .etiqueta { font-size: 9.5px; }
    .nav-centro {
      flex: 1;
      position: relative;
      display: flex;
      justify-content: center;
    }
    .nav-inferior .nav-home {
      position: absolute;
      top: -24px;
      left: 50%;
      transform: translateX(-50%);
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: #22c55e;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      border: 4px solid #f7f7f8;
      box-shadow: 0 4px 10px rgba(34,197,94,0.4);
      cursor: pointer;
      padding: 0;
    }
    .nav-inferior .nav-home.activo { background: #16a34a; }
    .badge-nav {
      position: absolute;
      top: 3px;
      right: 18%;
      background: #ef4444;
      color: #ffffff;
      font-size: 9px;
      font-weight: 700;
      border-radius: 999px;
      padding: 1px 5px;
    }
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      z-index: 50;
    }
    .panel {
      background: #ffffff;
      width: 100%;
      max-width: 390px;
      border-radius: 20px 20px 0 0;
      padding: 22px;
      max-height: 82vh;
      overflow-y: auto;
    }
    .panel h3 { margin-top: 0; }
    .panel p { font-size: 13.5px; line-height: 1.5; color: #444444; }
    .producto-nombre-modal { font-weight: 600; margin-top: -8px; }
    .acciones-form { margin-top: 14px; display: flex; flex-direction: column; gap: 6px; }
    .marco-escaneo {
      position: relative;
      width: 100%;
      height: 160px;
      background: #111318;
      border: 3px dashed #22c55e;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }
    .linea-escaneo {
      position: absolute;
      left: 6%;
      right: 6%;
      height: 3px;
      background: #ef4444;
      box-shadow: 0 0 8px 2px rgba(239,68,68,0.7);
      animation: escanear 1.6s linear infinite;
    }
    @keyframes escanear {
      0% { top: 6%; }
      50% { top: 88%; }
      100% { top: 6%; }
    }
    .texto-escaneo { color: #f7f7f8; font-size: 12.5px; text-align: center; padding: 0 12px; }
    .texto-escaneo-ok { color: #86efac; font-weight: 700; }
    .grid-escaneo {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 6px;
      max-height: 160px;
      overflow-y: auto;
    }
    .chip-producto {
      background: #f7f7f8;
      border: 1px solid #e5e7eb;
      border-radius: 999px;
      padding: 7px 12px;
      font-size: 12px;
      cursor: pointer;
    }
    .toast {
      position: fixed;
      bottom: 88px;
      left: 50%;
      transform: translateX(-50%);
      background: #222222;
      color: #ffffff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 13px;
      z-index: 60;
      max-width: 340px;
      text-align: center;
    }
  `]
})
export class AppComponent implements AfterViewChecked {
  @ViewChild('chatScroll') chatScrollRef?: ElementRef<HTMLDivElement>;

  seccion: Seccion = 'inicio';
  guiaAbierta = false;

  productos: Producto[] = [
    { id: 'p1', nombre: 'Agua San Luis 625 ml', precio: 2.00, stock: 18, stockMinimo: 6, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: false, palabras: ['agua san luis', 'agua', 'san luis'] },
    { id: 'p2', nombre: 'Coca-Cola 500 ml', precio: 3.50, stock: 12, stockMinimo: 5, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: false, palabras: ['coca cola', 'coca-cola', 'coca'] },
    { id: 'p3', nombre: 'Inca Kola 500 ml', precio: 3.50, stock: 10, stockMinimo: 5, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: false, palabras: ['inca kola', 'inca'] },
    { id: 'p4', nombre: 'Leche Gloria tarro', precio: 4.20, stock: 14, stockMinimo: 6, fechaCompra: null, fechaVencimiento: '28/05/2025', prioridadBajoStock: false, sinRotacion: false, palabras: ['leche gloria', 'leche'] },
    { id: 'p5', nombre: 'Pan francés unidad', precio: 0.40, stock: 40, stockMinimo: 15, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: false, palabras: ['pan frances', 'pan'] },
    { id: 'p6', nombre: 'Arroz costeño 1 kg', precio: 5.00, stock: 8, stockMinimo: 4, fechaCompra: null, fechaVencimiento: '15/07/2025', prioridadBajoStock: false, sinRotacion: true, palabras: ['arroz costeno', 'arroz'] },
    { id: 'p7', nombre: 'Azúcar 1 kg', precio: 4.50, stock: 7, stockMinimo: 4, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: true, palabras: ['azucar'] },
    { id: 'p8', nombre: 'Aceite Primor 900 ml', precio: 9.50, stock: 6, stockMinimo: 3, fechaCompra: null, fechaVencimiento: '10/06/2025', prioridadBajoStock: true, sinRotacion: false, palabras: ['aceite primor', 'aceite'] },
    { id: 'p9', nombre: 'Galleta Oreo personal', precio: 1.50, stock: 20, stockMinimo: 8, fechaCompra: null, fechaVencimiento: '20/06/2025', prioridadBajoStock: false, sinRotacion: true, palabras: ['galleta oreo', 'galletas oreo', 'oreo', 'galleta', 'galletas'] },
    { id: 'p10', nombre: 'Fideos Don Vittorio 500 g', precio: 4.00, stock: 9, stockMinimo: 4, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: false, sinRotacion: true, palabras: ['fideos don vittorio', 'fideos', 'vittorio'] },
    { id: 'p11', nombre: 'Yogurt Gloria 1 L', precio: 7.50, stock: 5, stockMinimo: 3, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: true, sinRotacion: false, palabras: ['yogurt gloria', 'yogurt'] },
    { id: 'p12', nombre: 'Atún Florida lata', precio: 6.50, stock: 6, stockMinimo: 3, fechaCompra: null, fechaVencimiento: null, prioridadBajoStock: true, sinRotacion: false, palabras: ['atun florida', 'atun'] }
  ];

  ventas: Venta[] = [];
  gastos: Gasto[] = [];

  filtroCuenta: 'dia' | 'semana' | 'mes' | 'anio' = 'dia';
  datosMockCuenta: { [k in 'semana' | 'mes' | 'anio']: { ventas: number; gastos: number; filas: FilaVenta[] } } = {
    semana: {
      ventas: 1850, gastos: 420,
      filas: [
        { producto: 'Pan francés unidad', productoId: 'p5', cantidad: 10, precio: 0.40, hora: 'Lun 08:40' },
        { producto: 'Coca-Cola 500 ml', productoId: 'p2', cantidad: 3, precio: 3.50, hora: 'Lun 10:15' },
        { producto: 'Inca Kola 500 ml', productoId: 'p3', cantidad: 2, precio: 3.50, hora: 'Mar 12:05' },
        { producto: 'Leche Gloria tarro', productoId: 'p4', cantidad: 1, precio: 4.20, hora: 'Mié 09:30' },
        { producto: 'Aceite Primor 900 ml', productoId: 'p8', cantidad: 1, precio: 9.50, hora: 'Jue 17:20' },
        { producto: 'Galleta Oreo personal', productoId: 'p9', cantidad: 4, precio: 1.50, hora: 'Vie 16:10' },
        { producto: 'Agua San Luis 625 ml', productoId: 'p1', cantidad: 5, precio: 2.00, hora: 'Sáb 11:00' },
        { producto: 'Yogurt Gloria 1 L', productoId: 'p11', cantidad: 2, precio: 7.50, hora: 'Dom 10:45' }
      ]
    },
    mes: {
      ventas: 7400, gastos: 1650,
      filas: [
        { producto: 'Arroz costeño 1 kg', productoId: 'p6', cantidad: 5, precio: 5.00, hora: '03/07 09:10' },
        { producto: 'Coca-Cola 500 ml', productoId: 'p2', cantidad: 12, precio: 3.50, hora: '07/07 12:30' },
        { producto: 'Pan francés unidad', productoId: 'p5', cantidad: 30, precio: 0.40, hora: '10/07 08:15' },
        { producto: 'Aceite Primor 900 ml', productoId: 'p8', cantidad: 4, precio: 9.50, hora: '14/07 17:45' },
        { producto: 'Fideos Don Vittorio 500 g', productoId: 'p10', cantidad: 6, precio: 4.00, hora: '18/07 11:20' },
        { producto: 'Atún Florida lata', productoId: 'p12', cantidad: 5, precio: 6.50, hora: '22/07 16:00' },
        { producto: 'Galleta Oreo personal', productoId: 'p9', cantidad: 10, precio: 1.50, hora: '26/07 15:30' },
        { producto: 'Leche Gloria tarro', productoId: 'p4', cantidad: 8, precio: 4.20, hora: '29/07 09:50' }
      ]
    },
    anio: {
      ventas: 86500, gastos: 19800,
      filas: [
        { producto: 'Coca-Cola 500 ml', productoId: 'p2', cantidad: 40, precio: 3.50, hora: '18/01 10:00' },
        { producto: 'Pan francés unidad', productoId: 'p5', cantidad: 120, precio: 0.40, hora: '22/02 08:20' },
        { producto: 'Arroz costeño 1 kg', productoId: 'p6', cantidad: 25, precio: 5.00, hora: '14/03 09:40' },
        { producto: 'Aceite Primor 900 ml', productoId: 'p8', cantidad: 18, precio: 9.50, hora: '09/04 17:15' },
        { producto: 'Leche Gloria tarro', productoId: 'p4', cantidad: 30, precio: 4.20, hora: '26/05 09:05' },
        { producto: 'Yogurt Gloria 1 L', productoId: 'p11', cantidad: 15, precio: 7.50, hora: '11/06 11:30' },
        { producto: 'Galleta Oreo personal', productoId: 'p9', cantidad: 35, precio: 1.50, hora: '19/07 16:50' },
        { producto: 'Fideos Don Vittorio 500 g', productoId: 'p10', cantidad: 20, precio: 4.00, hora: '03/09 13:10' },
        { producto: 'Atún Florida lata', productoId: 'p12', cantidad: 22, precio: 6.50, hora: '27/10 15:25' },
        { producto: 'Inca Kola 500 ml', productoId: 'p3', cantidad: 28, precio: 3.50, hora: '12/12 10:10' }
      ]
    }
  };

  ultimaVenta: Venta | null = null;
  siguienteVentaId = 1;
  siguienteGastoId = 1;

  mercModoNuevo = false;
  mercProductoId = '';
  mercCantidad = 1;
  nuevoNombre = '';
  nuevoPrecio = 0;
  nuevoStockInicial = 0;

  gastoDescripcion = '';
  gastoMonto = 0;

  productoEdicionRapida: Producto | null = null;
  cantidadEdicionRapida = 0;

  productoDetalle: Producto | null = null;
  detalleDraft: { precio: number; stockMinimo: number; fechaCompra: string; fechaVencimiento: string } = { precio: 0, stockMinimo: 0, fechaCompra: '', fechaVencimiento: '' };

  alertaSeleccionada: Alerta | null = null;
  recomendacionSeleccionada: Recomendacion | null = null;
  filaSeleccionada: FilaVenta | null = null;

  escaneoAbierto = false;
  escaneoContexto: 'venta' | 'mercaderia' = 'venta';
  escaneoEscaneando = false;
  escaneoProductoDetectado: Producto | null = null;
  escaneoCantidad = 1;

  mensajeConfirmacion = '';

  chatMensajes: MensajeChat[] = [
    { de: 'bot', texto: 'Hola, soy BodeYa. Escribe el producto que vendiste (ej. 1 coca cola, 2 pan francés)' }
  ];
  chatInput = '';

  ventasPrueba: string[] = [
    '2 Coca-Cola 500 ml, 1 pan francés',
    '1 leche Gloria tarro, 2 galleta Oreo personal',
    '1 arroz costeño 1 kg, 1 aceite Primor 900 ml',
    '3 pan francés, 1 Inca Kola 500 ml',
    '1 yogurt Gloria 1 L, 1 azúcar 1 kg',
    '2 agua San Luis 625 ml, 1 galleta Oreo personal',
    '1 atún Florida lata, 1 fideos Don Vittorio 500 g',
    '1 Coca-Cola 500 ml, 2 pan francés, 1 leche Gloria tarro'
  ];

  ngAfterViewChecked() {
    if (this.seccion === 'venta' && this.chatScrollRef) {
      try {
        this.chatScrollRef.nativeElement.scrollTop = this.chatScrollRef.nativeElement.scrollHeight;
      } catch (e) {}
    }
  }

  get ventasTotal(): number {
    return this.ventas.reduce((s, v) => s + v.total, 0);
  }
  get numeroVentas(): number {
    return this.ventas.length;
  }
  get ticketPromedio(): number {
    return this.numeroVentas ? this.ventasTotal / this.numeroVentas : 0;
  }
  get gastosTotal(): number {
    return this.gastos.reduce((s, g) => s + g.monto, 0);
  }
  get datosPeriodoActual(): { ventas: number; gastos: number; filas: FilaVenta[] } {
    if (this.filtroCuenta === 'dia') {
      const filas: FilaVenta[] = [];
      for (const v of this.ventas) {
        for (const item of v.items) {
          filas.push({ producto: item.nombre, productoId: item.productoId, cantidad: item.cantidad, precio: item.precioUnitario, hora: v.hora });
        }
      }
      return { ventas: this.ventasTotal, gastos: this.gastosTotal, filas };
    }
    return this.datosMockCuenta[this.filtroCuenta];
  }
  get ingresosPeriodo(): number {
    return this.datosPeriodoActual.ventas - this.datosPeriodoActual.gastos;
  }
  get alertas(): Alerta[] {
    const lista: Alerta[] = [];
    for (const p of this.productos.filter(p => this.esBajoStock(p))) {
      lista.push({
        tipo: 'stock', icono: '📉',
        mensaje: p.nombre + ': stock bajo',
        porque: 'Quedan ' + p.stock + ' unidades y el mínimo recomendado es ' + p.stockMinimo + '.',
        impacto: 'Podrías quedarte sin este producto en un momento de alta venta.',
        accion: 'Reponer pronto en tu próxima compra a proveedor.'
      });
    }
    for (const p of this.productos.filter(p => p.fechaVencimiento)) {
      lista.push({
        tipo: 'vencimiento', icono: '⏰',
        mensaje: p.nombre + ': por vencer',
        porque: 'Vence el ' + p.fechaVencimiento + '.',
        impacto: 'Si no se vende a tiempo, se pierde el producto o el dinero invertido.',
        accion: 'Ofrécelo primero a tus clientes o considera una pequeña rebaja.'
      });
    }
    for (const p of this.productos.filter(p => p.sinRotacion)) {
      lista.push({
        tipo: 'rotacion', icono: '🐌',
        mensaje: p.nombre + ': sin rotación',
        porque: 'Este producto casi no se ha vendido en los últimos días.',
        impacto: 'El dinero invertido en él está inmovilizado.',
        accion: 'Evalúa una promoción o pausa su reposición por ahora.'
      });
    }
    return lista;
  }

  get recomendaciones(): Recomendacion[] {
    const lista: Recomendacion[] = [];
    const bajo = this.productos.find(p => this.esBajoStock(p));
    if (bajo) {
      const sugerido = Math.max(6, bajo.stockMinimo * 2);
      lista.push({
        icono: '🛒',
        texto: 'Repón ' + sugerido + ' unidades de ' + bajo.nombre + '.',
        motivo: 'El stock está en ' + bajo.stock + ' unidades, cerca o por debajo del mínimo (' + bajo.stockMinimo + ').',
        impacto: 'Evitas quedarte sin el producto en un momento de alta venta.',
        accion: 'Agrégalo en tu próxima compra a proveedor.'
      });
    }
    const sinRotacion = this.productos.find(p => p.sinRotacion);
    if (sinRotacion) {
      lista.push({
        icono: '⊗',
        texto: 'No compres más ' + sinRotacion.nombre + ' esta semana.',
        motivo: 'Hay stock suficiente (' + sinRotacion.stock + ' unidades) y baja rotación.',
        impacto: 'Evitas tener dinero inmovilizado en un producto que casi no se vende.',
        accion: 'Espera antes de volver a comprarlo.'
      });
    }
    lista.push({
      icono: '📢',
      texto: 'Promueve gaseosa 500 ml.',
      motivo: 'Es un producto de venta frecuente y buen margen.',
      impacto: 'Puede aumentar tus ventas del día.',
      accion: 'Ofrécela junto con pan o snacks al momento de cobrar.'
    });
    lista.push({
      icono: '⚖️',
      texto: 'Revisa tus alertas pendientes' + (this.alertas.length ? ' (' + this.alertas.length + ')' : '') + '.',
      motivo: 'Tienes ' + this.alertas.length + ' alerta(s) activa(s) en tu inventario.',
      impacto: 'Detectarlas a tiempo evita pérdidas de stock o de dinero.',
      accion: 'Revisa la sección Alertas y atiende primero las más urgentes.'
    });
    lista.push({
      icono: '♡',
      texto: 'Pequeñas acciones, grandes resultados.',
      motivo: 'Mantener tu inventario y tus ventas al día te da mejor información.',
      impacto: 'Tomas decisiones más rápidas y con menos errores.',
      accion: 'Registra tus ventas y gastos apenas ocurran.'
    });
    return lista;
  }

  esBajoStock(p: Producto): boolean {
    return p.prioridadBajoStock || p.stock <= p.stockMinimo;
  }

  tituloSeccion(): string {
    switch (this.seccion) {
      case 'inicio': return 'Inicio';
      case 'venta': return 'Registrar Venta';
      case 'mercaderia': return 'Ingresar Mercadería';
      case 'gasto': return 'Registrar Gasto';
      case 'inventario': return 'Revisar Inventario';
      case 'cuenta': return 'Ventas Totales';
      case 'alertas': return 'Ver Alertas';
      default: return '';
    }
  }

  cambiarSeccion(s: Seccion) {
    this.seccion = s;
    this.cerrarTodosLosModales();
  }

  cerrarTodosLosModales() {
    this.alertaSeleccionada = null;
    this.recomendacionSeleccionada = null;
    this.filaSeleccionada = null;
    this.productoDetalle = null;
    this.productoEdicionRapida = null;
    this.escaneoAbierto = false;
    this.escaneoProductoDetectado = null;
    this.escaneoEscaneando = false;
  }

  toggleGuia() {
    this.guiaAbierta = !this.guiaAbierta;
  }

  horaActual(): string {
    const d = new Date();
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  mostrarMensaje(texto: string) {
    this.mensajeConfirmacion = texto;
    setTimeout(() => { this.mensajeConfirmacion = ''; }, 2200);
  }

  normalizar(texto: string): string {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  parseCantidadYResto(segmento: string): { cantidad: number; resto: string } {
    const normalizado = this.normalizar(segmento);
    const matchNum = normalizado.match(/^(\d+)\s*(.*)$/);
    if (matchNum) {
      return { cantidad: parseInt(matchNum[1], 10) || 1, resto: matchNum[2] };
    }
    const numerosTexto: { [k: string]: number } = { uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
    const palabras = normalizado.split(' ');
    if (palabras.length && numerosTexto[palabras[0]]) {
      return { cantidad: numerosTexto[palabras[0]], resto: palabras.slice(1).join(' ') };
    }
    return { cantidad: 1, resto: normalizado };
  }

  buscarProductoPorTexto(resto: string): Producto | null {
    let mejor: Producto | null = null;
    let mejorPuntaje = 0;
    for (const p of this.productos) {
      let puntaje = 0;
      for (const palabra of p.palabras) {
        if (resto.includes(palabra)) {
          puntaje += palabra.length;
        }
      }
      if (puntaje > mejorPuntaje) {
        mejorPuntaje = puntaje;
        mejor = p;
      }
    }
    return mejorPuntaje > 0 ? mejor : null;
  }

  registrarVentaDesdeTexto(texto: string) {
    const segmentos = texto.split(',').flatMap(s => s.split(/\sy\s/i));
    const items: ItemVenta[] = [];
    const noReconocidos: string[] = [];

    for (let seg of segmentos) {
      seg = seg.trim();
      if (!seg) continue;
      const { cantidad, resto } = this.parseCantidadYResto(seg);
      const producto = this.buscarProductoPorTexto(resto);
      if (producto) {
        const existente = items.find(i => i.productoId === producto.id);
        if (existente) {
          existente.cantidad += cantidad;
          existente.subtotal = existente.cantidad * existente.precioUnitario;
        } else {
          items.push({ productoId: producto.id, nombre: producto.nombre, cantidad, precioUnitario: producto.precio, subtotal: cantidad * producto.precio });
        }
      } else {
        noReconocidos.push(seg);
      }
    }

    if (!items.length) {
      this.agregarMensajeBot('No reconocí ningún producto en tu mensaje. ¿Puedes escribirlo así: "2 Coca-Cola 500 ml, 1 pan francés"?');
      return;
    }

    for (const item of items) {
      const producto = this.productos.find(p => p.id === item.productoId);
      if (producto) {
        producto.stock = Math.max(0, producto.stock - item.cantidad);
        if (producto.sinRotacion) producto.sinRotacion = false;
      }
    }

    const total = items.reduce((s, i) => s + i.subtotal, 0);
    const venta: Venta = { id: this.siguienteVentaId++, items, total, hora: this.horaActual() };
    this.ventas.push(venta);
    this.ultimaVenta = venta;

    let resumen = 'Venta registrada ✅\n';
    for (const item of items) {
      resumen += item.cantidad + ' x ' + item.nombre + ' — S/ ' + item.precioUnitario.toFixed(2) + ' c/u = S/ ' + item.subtotal.toFixed(2) + '\n';
    }
    resumen += 'Total: S/ ' + total.toFixed(2);
    if (noReconocidos.length) {
      resumen += '\n\nNo reconocí: ' + noReconocidos.join(', ') + '. ¿Puedes precisarlo?';
    }

    this.agregarMensajeBot(resumen);
  }

  anularUltimaVenta() {
    if (!this.ultimaVenta) {
      this.agregarMensajeBot('No tengo ninguna venta reciente para corregir.');
      return;
    }
    const venta = this.ultimaVenta;
    for (const item of venta.items) {
      const producto = this.productos.find(p => p.id === item.productoId);
      if (producto) producto.stock += item.cantidad;
    }
    this.ventas = this.ventas.filter(v => v.id !== venta.id);
    this.agregarMensajeBot('Registro corregido ✅. Se devolvió el stock y se actualizaron tus métricas.');
    this.ultimaVenta = this.ventas.length ? this.ventas[this.ventas.length - 1] : null;
  }

  respuestaProductosFaltantes(): string {
    const bajos = this.productos.filter(p => this.esBajoStock(p));
    if (!bajos.length) return 'Por ahora no tienes productos con stock bajo. Todo en orden.';
    let texto = 'Estos productos están bajos de stock:\n';
    for (const p of bajos) {
      texto += p.nombre + ': quedan ' + p.stock + ' (mínimo ' + p.stockMinimo + ')\n';
    }
    return texto.trim();
  }

  respuestaEstadoDia(): string {
    return 'Hoy vendiste S/ ' + this.ventasTotal.toFixed(2) + ' en ' + this.numeroVentas + ' ventas.\nTicket promedio: S/ ' + this.ticketPromedio.toFixed(2) + '\nGastos del día: S/ ' + this.gastosTotal.toFixed(2);
  }

  respuestaAlertas(): string {
    if (!this.alertas.length) return 'No tienes alertas pendientes.';
    return this.alertas.map(a => '• ' + a.mensaje).join('\n');
  }

  agregarMensajeBot(texto: string, opciones?: string[]) {
    this.chatMensajes.push({ de: 'bot', texto, opciones });
  }

  procesarMensaje(textoOriginal: string) {
    const texto = this.normalizar(textoOriginal);

    if (texto === 'registrar venta') {
      this.agregarMensajeBot('Escribe los productos y cantidades que vendiste. Por ejemplo: "2 Coca-Cola 500 ml, 1 pan francés".');
      return;
    }
    if (texto.includes('consultar producto') || texto.includes('que me falta') || texto.includes('que esta bajo') || texto.includes('bajo de stock') || texto.includes('me faltan')) {
      this.agregarMensajeBot(this.respuestaProductosFaltantes());
      return;
    }
    if (texto.includes('estado del dia') || texto.includes('cuanto vendi') || texto.includes('como va mi caja') || texto.includes('consultar estado')) {
      this.agregarMensajeBot(this.respuestaEstadoDia());
      return;
    }
    if (texto === 'ver alertas' || texto === 'alertas') {
      this.agregarMensajeBot(this.respuestaAlertas());
      return;
    }
    if (texto.includes('corregir') || texto.includes('anular')) {
      this.anularUltimaVenta();
      return;
    }

    this.registrarVentaDesdeTexto(textoOriginal);
  }

  enviarMensaje(textoOpcional?: string) {
    const mensaje = (textoOpcional !== undefined ? textoOpcional : this.chatInput).trim();
    if (!mensaje) return;
    this.chatMensajes.push({ de: 'usuario', texto: mensaje });
    this.chatInput = '';
    this.procesarMensaje(mensaje);
  }

  confirmarMercaderiaExistente() {
    if (!this.mercProductoId || this.mercCantidad < 1) return;
    const producto = this.productos.find(p => p.id === this.mercProductoId);
    if (producto) {
      producto.stock += this.mercCantidad;
    }
    this.mercProductoId = '';
    this.mercCantidad = 1;
    this.mostrarMensaje('Mercadería ingresada');
  }

  crearProductoNuevo() {
    const nombre = this.nuevoNombre.trim();
    if (!nombre || this.nuevoPrecio <= 0 || this.nuevoStockInicial < 0) return;
    const id = 'p' + (this.productos.length + 1) + '_' + Date.now();
    const normalizado = this.normalizar(nombre);
    const primeraPalabra = normalizado.split(' ')[0];
    this.productos.push({
      id,
      nombre,
      precio: this.nuevoPrecio,
      stock: this.nuevoStockInicial,
      stockMinimo: Math.max(3, Math.round(this.nuevoStockInicial * 0.3)),
      fechaCompra: null,
      fechaVencimiento: null,
      prioridadBajoStock: false,
      sinRotacion: false,
      palabras: [normalizado, primeraPalabra]
    });
    this.nuevoNombre = '';
    this.nuevoPrecio = 0;
    this.nuevoStockInicial = 0;
    this.mostrarMensaje('Producto nuevo agregado');
  }

  confirmarGasto() {
    if (!this.gastoDescripcion.trim() || this.gastoMonto <= 0) return;
    this.gastos.push({ id: this.siguienteGastoId++, descripcion: this.gastoDescripcion.trim(), monto: this.gastoMonto });
    this.gastoDescripcion = '';
    this.gastoMonto = 0;
    this.mostrarMensaje('Gasto registrado');
  }

  abrirEdicionRapida(p: Producto, event: Event) {
    event.stopPropagation();
    this.productoEdicionRapida = p;
    this.cantidadEdicionRapida = p.stock;
  }

  guardarEdicionRapida() {
    if (!this.productoEdicionRapida) return;
    this.productoEdicionRapida.stock = Math.max(0, this.cantidadEdicionRapida);
    this.productoEdicionRapida = null;
    this.mostrarMensaje('Stock actualizado');
  }

  abrirDetalleProducto(p: Producto) {
    this.productoDetalle = p;
    this.detalleDraft = {
      precio: p.precio,
      stockMinimo: p.stockMinimo,
      fechaCompra: p.fechaCompra || '',
      fechaVencimiento: p.fechaVencimiento || ''
    };
  }

  guardarDetalleProducto() {
    if (!this.productoDetalle) return;
    this.productoDetalle.precio = this.detalleDraft.precio;
    this.productoDetalle.stockMinimo = this.detalleDraft.stockMinimo;
    this.productoDetalle.fechaCompra = this.detalleDraft.fechaCompra.trim() ? this.detalleDraft.fechaCompra.trim() : null;
    this.productoDetalle.fechaVencimiento = this.detalleDraft.fechaVencimiento.trim() ? this.detalleDraft.fechaVencimiento.trim() : null;
    this.productoDetalle = null;
    this.mostrarMensaje('Producto actualizado');
  }

  verDetalleAlerta(a: Alerta) {
    this.alertaSeleccionada = a;
  }

  verDetalleRecomendacion(r: Recomendacion) {
    this.recomendacionSeleccionada = r;
  }

  verDetalleFila(f: FilaVenta) {
    this.filaSeleccionada = f;
  }

  stockDeProducto(productoId: string): number {
    const p = this.productos.find(p => p.id === productoId);
    return p ? p.stock : 0;
  }

  cambiarFiltroCuenta(f: 'dia' | 'semana' | 'mes' | 'anio') {
    this.filtroCuenta = f;
  }

  abrirEscaner(contexto: 'venta' | 'mercaderia') {
    this.escaneoContexto = contexto;
    this.escaneoAbierto = true;
    this.escaneoProductoDetectado = null;
    this.escaneoEscaneando = false;
    this.escaneoCantidad = 1;
  }

  simularDeteccion(p: Producto) {
    this.escaneoEscaneando = true;
    setTimeout(() => {
      this.escaneoEscaneando = false;
      this.escaneoProductoDetectado = p;
      this.escaneoCantidad = 1;
    }, 700);
  }

  confirmarEscaneo() {
    if (!this.escaneoProductoDetectado) return;
    if (this.escaneoContexto === 'venta') {
      const texto = this.escaneoCantidad + ' ' + this.escaneoProductoDetectado.nombre;
      this.chatMensajes.push({ de: 'usuario', texto: '📷 ' + texto });
      this.registrarVentaDesdeTexto(texto);
    } else {
      this.mercModoNuevo = false;
      this.mercProductoId = this.escaneoProductoDetectado.id;
      this.mercCantidad = this.escaneoCantidad;
    }
    this.cerrarTodosLosModales();
  }
}

function configurarViewportMovil() {
  let meta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'viewport');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');

  const estilo = document.createElement('style');
  estilo.textContent = 'html, body { margin: 0; padding: 0; width: 100%; overflow-x: hidden; }';
  document.head.appendChild(estilo);
}

configurarViewportMovil();
bootstrapApplication(AppComponent).catch(err => console.error(err));
