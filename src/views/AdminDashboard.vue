<template>
  <div class="min-h-screen bg-grad-primary p-5 flex justify-center items-start overflow-auto transition-colors duration-300">
    <div class="max-w-7xl w-full bg-white dark:bg-[#1e1e2d] rounded-2xl shadow-2xl overflow-hidden flex flex-col min-h-[90vh] transition-colors duration-300">
      <!-- Header -->
      <header class="bg-grad-primary text-white p-5 md:p-7 flex justify-between items-center shrink-0 transition-all">
        <h1 class="text-2xl font-bold flex items-center gap-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="28" height="28">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Panel {{ authStore.user?.rol === 'super-admin' ? 'Administrativo' : (authStore.tenantName || 'Administrativo') }}
        </h1>
        <div class="flex items-center gap-4">
          <button @click="toggleTheme" class="p-2 hover:bg-white/15 rounded-lg transition-colors"
            :title="isDark ? 'Modo Claro' : 'Modo Oscuro'">
            <svg v-if="isDark" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="19.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
            <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          </button>
          <span class="hidden sm:inline font-medium">Hola, {{ authStore.user?.email || 'Admin' }}</span>
          <button class="p-2 hover:bg-white/15 rounded-lg transition-colors" @click="showPerfil = true" title="Mi Perfil">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </button>
          <button class="bg-white text-primary-600 px-5 py-2.5 rounded-lg font-bold text-sm shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all flex items-center gap-2" @click="logout" title="Cerrar Sesión">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Salir
          </button>
        </div>
      </header>

      <main class="p-5 md:p-8 flex-grow flex flex-col overflow-hidden">
        <!-- Tabs + Botón de Reporte -->
        <div class="flex flex-wrap justify-between items-center gap-4 mb-8 border-b border-slate-200 dark:border-slate-800 transition-colors">
          <div class="flex gap-2 sm:gap-4">
            <button v-for="tab in ['dashboard', 'empresas', 'usuarios']" :key="tab"
              :class="['px-4 sm:px-6 py-4 font-semibold text-sm transition-all border-b-2 capitalize flex items-center gap-2', 
                      activeTab === tab ? 'text-primary-600 border-primary-600 dark:text-primary-400 dark:border-primary-400 bg-slate-50 dark:bg-slate-800/50 rounded-t-lg' : 'text-slate-400 border-transparent hover:text-primary-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/30']"
              @click="activeTab = tab">
              <svg v-if="tab === 'dashboard'" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10M12 20V4M6 20v-4" /></svg>
              <svg v-if="tab === 'empresas'" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2" /><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M16 10h.01M8 10h.01M8 14h.01M12 14h.01M16 14h.01" /></svg>
              <svg v-if="tab === 'usuarios'" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>
              {{ tab }}
            </button>
          </div>

          <button
            v-if="authStore.user?.rol === 'admin'"
            @click="openReportModal"
            :disabled="loading"
            class="mb-2 sm:mb-0 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm shadow-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 18 15 15" />
            </svg>
            Reporte de Íconos
          </button>
        </div>

        <div v-if="loading" class="flex-grow flex flex-col items-center justify-center p-20 gap-4 text-slate-400 transition-opacity">
            <div class="w-10 h-10 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
            <p class="font-medium">Sincronizando datos...</p>
        </div>

        <div v-else class="flex-grow flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
            <!-- Dashboard Tab -->
            <div v-if="activeTab === 'dashboard'" class="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">

                <!-- Columna principal: Métricas -->
                <div class="flex flex-col gap-5">
                    <!-- DashboardMetrics solo para admins de tenant -->
                    <DashboardMetrics
                        v-if="authStore.user?.rol !== 'super-admin'"
                        :data="dashboardStats"
                        :loading="loadingStats"
                    />
                    <!-- Fallback para super-admin: tabla de empresas al frente -->
                    <div v-else class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                        <div class="p-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 class="font-bold text-slate-800 dark:text-white text-sm">Todas las Empresas</h3>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left">
                                <thead class="bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th class="px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Nombre</th>
                                        <th class="px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 w-[120px]">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                                    <tr v-for="company in companies" :key="company.id" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td class="px-4 py-3">
                                            <div class="flex items-center gap-3">
                                                <div class="w-8 h-8 bg-grad-primary rounded-lg flex items-center justify-center text-white font-bold text-xs uppercase shrink-0">{{ company.nombre.charAt(0) }}</div>
                                                <span class="font-semibold text-sm text-slate-700 dark:text-slate-200">{{ company.nombre }}</span>
                                            </div>
                                        </td>
                                        <td class="px-4 py-3">
                                            <button @click="exploreCompany(company)" class="bg-primary-500 text-white px-3 py-1 rounded-lg text-xs font-bold hover:brightness-110 active:scale-95 transition-all">Explorar</button>
                                        </td>
                                    </tr>
                                    <tr v-if="companies.length === 0">
                                        <td colspan="2" class="p-8 text-center text-slate-400 italic text-sm">No hay empresas registradas</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Sidebar derecha: Stats + Últimas Empresas -->
                <div class="flex flex-col gap-5">

                    <!-- Stats cards compactas -->
                    <div class="grid grid-cols-1 gap-3">
                        <div class="bg-grad-primary p-4 rounded-xl text-white shadow-lg shadow-indigo-500/20 flex items-center gap-4">
                            <div class="text-3xl font-bold leading-none">{{ companies.length }}</div>
                            <div>
                                <p class="text-xs font-medium opacity-80">Empresas</p>
                                <p class="text-[10px] opacity-60">activas</p>
                            </div>
                        </div>
                        <div class="bg-grad-primary p-4 rounded-xl text-white shadow-lg shadow-indigo-500/20 flex items-center gap-4">
                            <div class="text-3xl font-bold leading-none">{{ users.length }}</div>
                            <div>
                                <p class="text-xs font-medium opacity-80">Usuarios</p>
                                <p class="text-[10px] opacity-60">registrados</p>
                            </div>
                        </div>
                        <div class="bg-grad-primary p-4 rounded-xl text-white shadow-lg shadow-indigo-500/20 flex items-center gap-4">
                            <div class="text-3xl font-bold leading-none">{{ users.filter(u => u.rol === 'admin').length }}</div>
                            <div>
                                <p class="text-xs font-medium opacity-80">Admins</p>
                                <p class="text-[10px] opacity-60">en el sistema</p>
                            </div>
                        </div>
                    </div>

                    <!-- Últimas Empresas (sidebar) — solo para no super-admin -->
                    <div v-if="authStore.user?.rol !== 'super-admin'" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                        <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                            <h3 class="font-bold text-slate-800 dark:text-white text-sm">Últimas Empresas</h3>
                        </div>
                        <div class="divide-y divide-slate-100 dark:divide-slate-800">
                            <div v-for="company in companies.slice(0, 5)" :key="company.id"
                                class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                <div class="w-8 h-8 bg-grad-primary rounded-lg flex items-center justify-center text-white font-bold text-xs uppercase shrink-0">{{ company.nombre.charAt(0) }}</div>
                                <span class="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{{ company.nombre }}</span>
                                <button @click="exploreCompany(company)" class="bg-primary-500 text-white px-3 py-1 rounded-lg text-xs font-bold hover:brightness-110 active:scale-95 transition-all shrink-0">Ver</button>
                            </div>
                            <div v-if="companies.length === 0" class="p-6 text-center text-slate-400 italic text-xs">Sin empresas</div>
                        </div>
                    </div>

                </div>

            </div>

            <!-- Empresas Tab -->
            <div v-else-if="activeTab === 'empresas'" class="flex flex-col gap-6">
                <div class="flex justify-between items-center">
                    <h2 class="text-xl font-bold text-slate-800 dark:text-white">Gestión de Empresas</h2>
                    <button class="bg-success-500 hover:bg-green-600 text-white font-bold py-2 px-5 rounded-lg text-sm shadow-md transition-all active:scale-95 flex items-center gap-2" @click="showAddCompanyModal = true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                        Nueva Empresa
                    </button>
                </div>
                <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                    <table class="w-full text-left">
                        <thead class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Nombre</th>
                                <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">ID</th>
                                <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Acciones</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                            <tr v-for="company in companies" :key="company.id" class="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                <td class="p-4">
                                    <div class="flex items-center gap-3">
                                        <div class="w-9 h-9 bg-grad-primary rounded-lg flex items-center justify-center text-white font-bold text-sm uppercase shrink-0">
                                            {{ company.nombre.charAt(0) }}
                                        </div>
                                        <span class="font-semibold text-slate-700 dark:text-slate-200">{{ company.nombre }}</span>
                                    </div>
                                </td>
                                <td class="p-4 text-xs font-mono text-slate-500 dark:text-slate-400">{{ company.id }}</td>
                                <td class="p-4">
                                    <button @click="exploreCompany(company)" class="bg-primary-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all">
                                        Explorar
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="companies.length === 0">
                                <td colspan="3" class="p-10 text-center text-slate-400 italic">No hay empresas registradas</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Usuarios Tab -->
            <div v-else-if="activeTab === 'usuarios'" class="flex flex-col gap-6">
                <div class="flex justify-between items-center">
                    <h2 class="text-xl font-bold text-slate-800 dark:text-white">Gestión de Usuarios</h2>
                    <button class="bg-success-500 hover:bg-green-600 text-white font-bold py-2 px-5 rounded-lg text-sm shadow-md transition-all active:scale-95 flex items-center gap-2" @click="showAddUserModal = true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>
                        Nuevo Usuario
                    </button>
                </div>
                <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col flex-grow">
                    <div class="overflow-x-auto flex-grow">
                        <table class="w-full text-left">
                            <thead class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Usuario</th>
                                    <th class="p-4 text-[11px) font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Rol</th>
                                    <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Empresa</th>
                                    <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Permisos</th>
                                    <th class="p-4 text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 text-center w-[100px]">Acciones</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                                <tr v-for="user in paginatedUsers" :key="user.email" class="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td class="p-4">
                                        <div class="flex flex-col">
                                            <span class="font-bold text-slate-700 dark:text-slate-200">{{ user.nombre }}</span>
                                            <span class="text-xs text-slate-500 dark:text-slate-400 italic underline">{{ user.email }}</span>
                                        </div>
                                    </td>
                                    <td class="p-4">
                                        <span :class="[
                                            'text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-tighter',
                                            user.rol === 'admin' ? 'bg-red-500 text-white' : 
                                            user.rol === 'editor' ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'
                                        ]">
                                            {{ user.rol === 'admin' ? 'admin' : (user.rol === 'editor' ? 'editor' : 'usuario') }}
                                        </span>
                                    </td>
                                    <td class="p-4">
                                        <span v-if="user.empresaNombre || user.empresa" class="text-xs font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300">
                                            {{ user.empresaNombre || user.empresa }}
                                        </span>
                                        <span v-else class="text-slate-300">—</span>
                                    </td>
                                    <td class="p-4">
                                        <div class="flex items-center" v-if="user.rol !== 'admin'">
                                            <BaseSwitch :modelValue="!!user.puedeEliminar" @update:modelValue="toggleDeletePermission(user, $event)" title="Permiso para eliminar" />
                                            <span class="ml-2 text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Eliminar</span>
                                        </div>
                                        <div v-else class="text-red-500" title="Administrador tiene permisos totales">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                            </svg>
                                        </div>
                                    </td>
                                    <td class="p-4">
                                        <div class="flex justify-center items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button @click="editUser(user)" class="p-2 text-primary-500 hover:bg-primary-500 hover:text-white rounded-lg border border-primary-500/20 transition-all" title="Editar usuario">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                </svg>
                                            </button>
                                            <button @click="deleteUser(user)" v-if="user.email !== authStore.user?.email" class="p-2 text-red-500 hover:bg-red-500 hover:text-white rounded-lg border border-red-500/20 transition-all" title="Eliminar usuario">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                                                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="paginatedUsers.length === 0">
                                    <td colspan="5" class="p-10 text-center text-slate-400 italic">No hay usuarios registrados</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex justify-between items-center" v-if="totalPages > 1">
                        <button class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition-all" @click="prevPage" :disabled="currentPage === 1">Anterior</button>
                        <span class="text-xs font-bold text-slate-500 uppercase tracking-widest">Página {{ currentPage }} de {{ totalPages }}</span>
                        <button class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-1.5 rounded-lg text-sm font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 transition-all" @click="nextPage" :disabled="currentPage === totalPages">Siguiente</button>
                    </div>
                </div>
            </div>
        </div>
      </main>
    </div>

    <!-- Modals -->
    <BaseModal :show="showAddCompanyModal" title="Nueva Empresa" @close="showAddCompanyModal = false">
        <form id="addCompanyForm" @submit.prevent="saveCompany" class="flex flex-col gap-6">
            <BaseInput label="Nombre de la Empresa" v-model="newCompany.nombre" placeholder="Ej. Content 360" required />
        </form>
        <template #footer>
            <BaseButton variant="secondary" @click="showAddCompanyModal = false">Cancelar</BaseButton>
            <BaseButton form="addCompanyForm" type="submit" :loading="saving">Guardar Empresa</BaseButton>
        </template>
    </BaseModal>

    <BaseModal :show="showAddUserModal" title="Nuevo Usuario" @close="showAddUserModal = false">
        <form id="addUserForm" @submit.prevent="saveUser" class="flex flex-col gap-4">
            <BaseInput label="Nombre Completo" v-model="newUser.nombre" placeholder="Juan Pérez" required />
            <BaseInput label="Email" type="email" v-model="newUser.email" placeholder="juan@empresa.com" required />
            <BaseInput label="Contraseña" type="password" v-model="newUser.clave" placeholder="••••••••" required />

            <div class="flex flex-col gap-1.5">
                <label class="text-sm font-semibold text-slate-700 dark:text-slate-300">Rol</label>
                <select v-model="newUser.rol" class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all">
                    <option value="usuario">Usuario Estándar</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Administrador</option>
                </select>
            </div>

            <div class="flex flex-col gap-1.5" v-if="newUser.rol === 'usuario' || newUser.rol === 'editor'">
                <label class="text-sm font-semibold text-slate-700 dark:text-slate-300">Empresa</label>
                <select v-model="newUser.empresaId" class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" required>
                    <option value="" disabled>Selecciona una empresa</option>
                    <option v-for="c in companies" :key="c.id" :value="c.id">
                        {{ c.nombre }}
                    </option>
                </select>
            </div>
        </form>
        <template #footer>
            <BaseButton variant="secondary" @click="showAddUserModal = false">Cancelar</BaseButton>
            <BaseButton form="addUserForm" type="submit" :loading="saving">Crear Usuario</BaseButton>
        </template>
    </BaseModal>

    <BaseModal :show="showEditUserModal" title="Editar Usuario" @close="showEditUserModal = false">
        <form id="editUserForm" @submit.prevent="updateUser" class="flex flex-col gap-4">
            <BaseInput label="Nombre Completo" v-model="editingUser.nombre" placeholder="Juan Pérez" required />
            <BaseInput label="Email" type="email" v-model="editingUser.email" disabled />
            <BaseInput label="Nueva Contraseña (Opcional)" type="password" v-model="editingUser.nuevaClave" placeholder="Dejar en blanco para mantener" />

            <div class="flex flex-col gap-1.5">
                <label class="text-sm font-semibold text-slate-700 dark:text-slate-300">Rol</label>
                <select v-model="editingUser.rol" class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all">
                    <option value="usuario">Usuario Estándar</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Administrador</option>
                </select>
            </div>

            <div class="flex flex-col gap-1.5" v-if="editingUser.rol === 'usuario' || editingUser.rol === 'editor'">
                <label class="text-sm font-semibold text-slate-700 dark:text-slate-300">Empresa</label>
                <select v-model="editingUser.empresaId" class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" required>
                    <option value="" disabled>Selecciona una empresa</option>
                    <option v-for="c in companies" :key="c.id" :value="c.id">
                        {{ c.nombre }}
                    </option>
                </select>
            </div>
        </form>
        <template #footer>
            <BaseButton variant="secondary" @click="showEditUserModal = false">Cancelar</BaseButton>
            <BaseButton form="editUserForm" type="submit" :loading="saving">Guardar Cambios</BaseButton>
        </template>
    </BaseModal>

    <BaseModal :show="showReportModal" title="Reporte de Íconos Subidos" @close="showReportModal = false">
        <div v-if="loadingReport" class="flex flex-col items-center justify-center py-10 gap-3 text-slate-500 dark:text-slate-400">
            <div class="w-8 h-8 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
            <p class="text-sm font-medium">Recopilando cantidad de íconos por empresa...</p>
        </div>

        <div v-else-if="reportError" class="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
            {{ reportError }}
        </div>

        <div v-else-if="reportData" class="flex flex-col gap-5">
            <!-- Resumen KPIs -->
            <div class="grid grid-cols-3 gap-3">
                <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-center">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Íconos</p>
                    <p class="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">{{ reportData.totalIconos.toLocaleString('es-CL') }}</p>
                </div>
                <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-center">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Empresas</p>
                    <p class="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{{ reportData.totalEmpresas }}</p>
                </div>
                <div class="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-center">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Copias</p>
                    <p class="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{{ reportData.totalClicks.toLocaleString('es-CL') }}</p>
                </div>
            </div>

            <!-- Desglose por empresa -->
            <div class="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50 dark:bg-slate-800 sticky top-0">
                        <tr>
                            <th class="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Empresa</th>
                            <th class="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">Íconos</th>
                            <th class="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">Copias</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                        <tr v-for="item in reportData.empresas" :key="item.empresaId" class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td class="px-4 py-2.5 font-medium text-slate-700 dark:text-slate-200">{{ item.empresaNombre }}</td>
                            <td class="px-4 py-2.5 text-right font-bold text-slate-800 dark:text-slate-100">{{ item.totalIconos.toLocaleString('es-CL') }}</td>
                            <td class="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{{ item.totalClicks.toLocaleString('es-CL') }}</td>
                        </tr>
                        <tr v-if="reportData.empresas.length === 0">
                            <td colspan="3" class="px-4 py-6 text-center text-slate-400 italic text-xs">No hay empresas registradas</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <p class="text-xs text-slate-500 dark:text-slate-400">
                El archivo Excel incluye una segunda hoja con el detalle completo de cada ícono.
            </p>
        </div>

        <template #footer>
            <BaseButton variant="secondary" @click="showReportModal = false">Cerrar</BaseButton>
            <button
                type="button"
                @click="downloadExcelReport"
                :disabled="loadingReport || !reportData"
                class="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
            >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="16" y2="17" />
                </svg>
                Excel (.xlsx)
            </button>
            <button
                type="button"
                @click="downloadPdfReport"
                :disabled="loadingReport || !reportData"
                class="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
            >
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M9 15h6" />
                </svg>
                PDF (.pdf)
            </button>
        </template>
    </BaseModal>

    <PerfilSlideover :show="showPerfil" @close="showPerfil = false" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { apiRequest, getDashboardStats } from '@/api/service';
import BaseInput from '@/components/BaseInput.vue';
import BaseButton from '@/components/BaseButton.vue';
import BaseSwitch from '@/components/BaseSwitch.vue';
import BaseModal from '@/components/BaseModal.vue';
import DashboardMetrics from '@/components/DashboardMetrics.vue';
import PerfilSlideover from '@/components/PerfilSlideover.vue';
import { useAuthStore } from '@/stores/auth';
import {
    fetchIconReportData,
    exportReportToExcel,
    exportReportToPdf
} from '@/utils/reportExport';

const router = useRouter();
const authStore = useAuthStore();
const companies = ref([]);
const users = ref([]);
const loading = ref(false);
const saving = ref(false);
const activeTab = ref('dashboard');
const showPerfil = ref(false);

// Dashboard metrics
const dashboardStats = ref({ ultimos_iconos: [], top_iconos: [], top_usuarios: [] });
const loadingStats = ref(false);

const currentPage = ref(1);
const itemsPerPage = 8;

const paginatedUsers = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    return users.value.slice(start, start + itemsPerPage);
});

const totalPages = computed(() => Math.ceil(users.value.length / itemsPerPage));

const nextPage = () => {
    if (currentPage.value < totalPages.value) currentPage.value++;
};

const prevPage = () => {
    if (currentPage.value > 1) currentPage.value--;
};

const showAddCompanyModal = ref(false);
const showAddUserModal = ref(false);
const showEditUserModal = ref(false);
const showReportModal = ref(false);
const loadingReport = ref(false);
const reportError = ref('');
const reportData = ref(null);

const newCompany = reactive({ nombre: '' });
const newUser = reactive({
    nombre: '',
    email: '',
    clave: '',
    rol: 'usuario',
    empresaId: ''
});
const editingUser = reactive({
    nombre: '',
    email: '',
    rol: 'usuario',
    empresaId: '',
    nuevaClave: ''
});

// Theme
const isDark = ref(false);

const toggleTheme = () => {
    isDark.value = !isDark.value;
    updateTheme();
};

const updateTheme = () => {
    if (isDark.value) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
};

const logout = () => {
    authStore.logout();
    router.push('/login');
};

const fetchData = async () => {
    loading.value = true;
    try {
        const [compRes, userRes] = await Promise.all([
            apiRequest('empresas'),
            apiRequest('usuarios')
        ]);

        if (compRes.success) companies.value = compRes.empresas || [];
        if (userRes.success) users.value = userRes.usuarios || [];
    } catch (error) {
        console.error('Error fetching data:', error);
    } finally {
        loading.value = false;
    }
};

const fetchDashboardStats = async () => {
    loadingStats.value = true;
    try {
        const res = await getDashboardStats();
        if (res.success) {
            dashboardStats.value = {
                ultimos_iconos: res.ultimos_iconos || [],
                top_iconos: res.top_iconos || [],
                top_usuarios: res.top_usuarios || [],
            };
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
    } finally {
        loadingStats.value = false;
    }
};

onMounted(async () => {
    fetchData();
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        isDark.value = savedTheme === 'dark';
    } else {
        isDark.value = false;
    }
    updateTheme();

    // Cargar info del tenant si falta (para usuarios no super-admin)
    if (authStore.isAuthenticated && authStore.user?.rol !== 'super-admin' && !authStore.tenantName) {
        await authStore.fetchTenantInfo();
    }

    // Cargar métricas del dashboard (solo para admins de tenant, no super-admin)
    if (authStore.user?.rol !== 'super-admin') {
        fetchDashboardStats();
    }
});

const saveCompany = async () => {
    saving.value = true;
    const res = await apiRequest('empresas', { method: 'POST', data: { nombre: newCompany.nombre } });
    if (res.success) {
        showAddCompanyModal.value = false;
        newCompany.nombre = '';
        fetchData();
    } else {
        alert(res.error);
    }
    saving.value = false;
};

const saveUser = async () => {
    saving.value = true;
    const res = await apiRequest('usuarios', { method: 'POST', data: { ...newUser } });
    if (res.success) {
        showAddUserModal.value = false;
        Object.assign(newUser, { nombre: '', email: '', clave: '', rol: 'usuario', empresaId: '' });
        fetchData();
    } else {
        alert(res.error);
    }
    saving.value = false;
};

const editUser = (user) => {
    editingUser.nombre = user.nombre || '';
    editingUser.email = user.email || '';
    editingUser.rol = user.rol || 'usuario';
    editingUser.empresaId = user.empresaId || '';
    editingUser.nuevaClave = '';
    showEditUserModal.value = true;
};

const updateUser = async () => {
    saving.value = true;
    const payload = {
        nombre: editingUser.nombre,
        rol: editingUser.rol,
        empresaId: (editingUser.rol === 'usuario' || editingUser.rol === 'editor') ? (editingUser.empresaId || null) : null,
    };
    if (editingUser.nuevaClave) {
        payload.nuevaClave = editingUser.nuevaClave;
    }
    
    const res = await apiRequest(`usuarios/${editingUser.email}`, { method: 'PUT', data: payload });
    if (res.success) {
        showEditUserModal.value = false;
        fetchData();
    } else {
        alert(res.error || 'Error al actualizar usuario');
    }
    saving.value = false;
};

const exploreCompany = (company) => {
    router.push({
        name: 'admin-explore',
        params: { id: company.id, nombre: company.nombre }
    });
};

const toggleDeletePermission = async (user, newValue) => {
    const originalValue = user.puedeEliminar;
    user.puedeEliminar = newValue;

    try {
        const res = await apiRequest(`usuarios/${user.email}`, {
            method: 'PUT',
            data: { puedeEliminar: newValue }
        });

        if (!res.success) {
            alert(res.error || 'Error al actualizar permiso');
            user.puedeEliminar = originalValue;
        }
    } catch {
        alert('Error de conexión');
        user.puedeEliminar = originalValue;
    }
};

const openReportModal = async () => {
    showReportModal.value = true;
    loadingReport.value = true;
    reportError.value = '';
    try {
        reportData.value = await fetchIconReportData(companies.value);
    } catch (error) {
        console.error('Error generating icon report:', error);
        reportError.value = 'No se pudo generar el reporte. Intenta nuevamente.';
    } finally {
        loadingReport.value = false;
    }
};

const downloadExcelReport = () => {
    if (!reportData.value) return;
    const tenantTitle = authStore.tenantName || 'Panel Administrativo';
    exportReportToExcel(reportData.value, tenantTitle);
};

const downloadPdfReport = () => {
    if (!reportData.value) return;
    const tenantTitle = authStore.tenantName || 'Panel Administrativo';
    exportReportToPdf(reportData.value, tenantTitle);
};

const deleteUser = async (user) => {
    if (!confirm(`¿Estás seguro que deseas eliminar al usuario ${user.nombre}? Esta acción no se puede deshacer.`)) {
        return;
    }

    try {
        const res = await apiRequest(`usuarios/${user.email}`, { method: 'DELETE' });
        if (res.success) {
            fetchData();
        } else {
            alert(res.error || 'Error al eliminar usuario');
        }
    } catch {
        alert('Error de conexión al eliminar usuario');
    }
};
</script>

<style scoped>
/* All manual legacy CSS replaced by Tailwind v4 utilities */
</style>
