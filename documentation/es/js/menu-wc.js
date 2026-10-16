'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">ats-web-app documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search">
    <input type="text" placeholder="Escribe para buscar">
    <button type="button"
        class="search-input-clear"
        aria-label="Clear search"
        data-search-input-clear>&times;</button>
</div>
` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Comenzando</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Descripción general
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        Léeme
                                </a>
                            </li>
                        <li class="link">
                            <a href="license.html"  data-type="chapter-link">
                                <span class="icon ion-ios-paper"></span>LICENSE
                            </a>
                        </li>
                                <li class="link">
                                    <a href="architecture.html" data-type="chapter-link">
                                        <span class="icon ion-ios-git-branch"></span>Arquitectura
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencias
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Propiedades
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter additional">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#additional-pages"'
                            : 'data-bs-target="#xs-additional-pages"' }>
                            <span class="icon ion-ios-book"></span>
                            <span>Manuales de Usuario</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="additional-pages"' : 'id="xs-additional-pages"' }>
                                    <li class="link ">
                                        <a href="additional-documentation/1.-arquitectura-general-y-ecosistema-ats.html" data-type="entity-link" data-context-id="additional">1. Arquitectura General y Ecosistema ATS</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/2.-autenticación,-sesión-y-seguridad.html" data-type="entity-link" data-context-id="additional">2. Autenticación, Sesión y Seguridad</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/3.-launcher-de-aplicaciones-satélites.html" data-type="entity-link" data-context-id="additional">3. Launcher de Aplicaciones Satélites</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/4.-gestión-global-de-empresas-(tenants).html" data-type="entity-link" data-context-id="additional">4. Gestión Global de Empresas (Tenants)</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/5.-integración-e-importación-satélite.html" data-type="entity-link" data-context-id="additional">5. Integración e Importación Satélite</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/6.-catálogo,-configuración-y-mantenimiento.html" data-type="entity-link" data-context-id="additional">6. Catálogo, Configuración y Mantenimiento</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/7.-planes,-facturación-y-suscripciones.html" data-type="entity-link" data-context-id="additional">7. Planes, Facturación y Suscripciones</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/8.-mesa-de-ayuda-y-tickets-de-soporte.html" data-type="entity-link" data-context-id="additional">8. Mesa de Ayuda y Tickets de Soporte</a>
                                    </li>
                                    <li class="link ">
                                        <a href="additional-documentation/9.-auditoría,-logs-y-eventos-en-tiempo-real.html" data-type="entity-link" data-context-id="additional">9. Auditoría, Logs y Eventos en Tiempo Real</a>
                                    </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Componentes</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/App.html" data-type="entity-link" >App</a>
                            </li>
                            <li class="link">
                                <a href="components/ApplicationMaintenanceTabComponent.html" data-type="entity-link" >ApplicationMaintenanceTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ApplicationSettingsTabComponent.html" data-type="entity-link" >ApplicationSettingsTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ApplicationsTabComponent.html" data-type="entity-link" >ApplicationsTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AuditTabComponent.html" data-type="entity-link" >AuditTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/AuthLayoutComponent.html" data-type="entity-link" >AuthLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/BackofficeSuiteComponent.html" data-type="entity-link" >BackofficeSuiteComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CompaniesTabComponent.html" data-type="entity-link" >CompaniesTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ConfirmAccountComponent.html" data-type="entity-link" >ConfirmAccountComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ForgotPasswordComponent.html" data-type="entity-link" >ForgotPasswordComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/HomeComponent.html" data-type="entity-link" >HomeComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LauncherTabComponent.html" data-type="entity-link" >LauncherTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LoginComponent.html" data-type="entity-link" >LoginComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/PublicLayoutComponent.html" data-type="entity-link" >PublicLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RegisterComponent.html" data-type="entity-link" >RegisterComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ResetPasswordComponent.html" data-type="entity-link" >ResetPasswordComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SsoCallbackComponent.html" data-type="entity-link" >SsoCallbackComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SubscriptionsTabComponent.html" data-type="entity-link" >SubscriptionsTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/SupportWidgetComponent.html" data-type="entity-link" >SupportWidgetComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/TicketsTabComponent.html" data-type="entity-link" >TicketsTabComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/UserLayoutComponent.html" data-type="entity-link" >UserLayoutComponent</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Inyectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/ApplicationBackupsService.html" data-type="entity-link" >ApplicationBackupsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ApplicationMaintenancesService.html" data-type="entity-link" >ApplicationMaintenancesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ApplicationResponsiblesService.html" data-type="entity-link" >ApplicationResponsiblesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ApplicationSettingsService.html" data-type="entity-link" >ApplicationSettingsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ApplicationsService.html" data-type="entity-link" >ApplicationsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ApplicationUpdatesService.html" data-type="entity-link" >ApplicationUpdatesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AuthService.html" data-type="entity-link" >AuthService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CompaniesService.html" data-type="entity-link" >CompaniesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/PlansService.html" data-type="entity-link" >PlansService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/RolesService.html" data-type="entity-link" >RolesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SocketService.html" data-type="entity-link" >SocketService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SubscriptionsService.html" data-type="entity-link" >SubscriptionsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SystemEventsService.html" data-type="entity-link" >SystemEventsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TicketsService.html" data-type="entity-link" >TicketsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TransactionsService.html" data-type="entity-link" >TransactionsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TypeApplicationsService.html" data-type="entity-link" >TypeApplicationsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserAuthLogsService.html" data-type="entity-link" >UserAuthLogsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UsersService.html" data-type="entity-link" >UsersService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#guards-links"' :
                            'data-bs-target="#xs-guards-links"' }>
                            <span class="icon ion-ios-lock"></span>
                            <span>Guardias</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="guards-links"' : 'id="xs-guards-links"' }>
                            <li class="link">
                                <a href="guards/authGuard.html" data-type="entity-link" >authGuard</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/ApplicationItem.html" data-type="entity-link" >ApplicationItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ApplicationSettingInterface.html" data-type="entity-link" >ApplicationSettingInterface</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ATSModule.html" data-type="entity-link" >ATSModule</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CompanyItem.html" data-type="entity-link" >CompanyItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/LauncherApp.html" data-type="entity-link" >LauncherApp</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PlanItem.html" data-type="entity-link" >PlanItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SubscriptionItem.html" data-type="entity-link" >SubscriptionItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SystemEventItem.html" data-type="entity-link" >SystemEventItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TransactionItem.html" data-type="entity-link" >TransactionItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/TypeApplicationItem.html" data-type="entity-link" >TypeApplicationItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserAuthLogItem.html" data-type="entity-link" >UserAuthLogItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserCompanyRelationItem.html" data-type="entity-link" >UserCompanyRelationItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/UserSession.html" data-type="entity-link" >UserSession</a>
                            </li>
                        </ul>
                    </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscelánea</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Funciones</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Rutas</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Cobertura de la documentación</a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});
