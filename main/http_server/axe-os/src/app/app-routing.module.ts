import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './components/home/home.component';
import { LogsComponent } from './components/logs/logs.component';
import { SystemComponent } from './components/system/system.component';
import { UpdateComponent } from './components/update/update.component';
import { SettingsComponent } from './components/settings/settings.component';
import { NetworkComponent } from './components/network/network.component';
import { SwarmComponent } from './components/swarm/swarm.component';
import { DesignComponent } from './components/design/design.component';
import { PoolComponent } from './components/pool/pool.component';
import { AppLayoutComponent } from './layout/app.layout.component';
import { AuthLoginComponent } from './components/auth-login/auth-login.component';
import { AuthSetupComponent } from './components/auth-setup/auth-setup.component';
import { ApModeGuard } from './guards/ap-mode.guard';
import { AuthGuard } from './guards/auth.guard';

const TITLE_PREFIX = 'AxeOS';

const routes: Routes = [
  {
    path: 'auth/login',
    component: AuthLoginComponent,
    title: `${TITLE_PREFIX} Login`,
  },
  {
    path: 'auth/setup',
    component: AuthSetupComponent,
    title: `${TITLE_PREFIX} Create account`,
  },
  {
      path: 'ap',
      component: AppLayoutComponent,
      canActivate: [AuthGuard],
      children: [
        {
          path: '',
          component: NetworkComponent,
          title: `${TITLE_PREFIX} Network`,
        }
      ]
  },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [AuthGuard, ApModeGuard],
    children: [
      {
        path: '',
        component: HomeComponent,
        title: TITLE_PREFIX,
      },
      {
        path: 'logs',
        component: LogsComponent,
        title: `${TITLE_PREFIX} Logs`,
      },
      {
        path: 'system',
        component: SystemComponent,
        title: `${TITLE_PREFIX} System`,
      },
      {
        path: 'update',
        component: UpdateComponent,
        title: `${TITLE_PREFIX} Update`,
      },
      {
        path: 'network',
        component: NetworkComponent,
        title: `${TITLE_PREFIX} Network`,
      },
      {
        path: 'settings',
        component: SettingsComponent,
        title: `${TITLE_PREFIX} Settings`,
      },
      {
        path: 'swarm',
        component: SwarmComponent,
        title: `${TITLE_PREFIX} Swarm`,
      },
      {
        path: 'design',
        component: DesignComponent,
        title: `${TITLE_PREFIX} Theme`,
      },
      {
        path: 'pool',
        component: PoolComponent,
        title: `${TITLE_PREFIX} Pool`,
      }
    ]
  },

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
