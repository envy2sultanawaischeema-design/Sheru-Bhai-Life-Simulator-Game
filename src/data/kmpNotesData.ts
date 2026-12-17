export type TargetPlatform = 'android' | 'ios' | 'desktop';

export type TopicCategory =
  | 'all'
  | 'architecture'
  | 'domain-flow'
  | 'ktor'
  | 'persistence'
  | 'koin'
  | 'ios-interop';

export interface ArchitectureLayer {
  id: string;
  order: string;
  name: string;
  sharedPercent: number;
  sourceSet: string;
  summaryRomanUrdu: string;
  responsibilities: string[];
  platformNotes: Record<TargetPlatform, {
    engineOrTool: string;
    detailRomanUrdu: string;
  }>;
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
}

export interface NoteSection {
  id: string;
  number: string;
  category: Exclude<TopicCategory, 'all'>;
  title: string;
  subtitle: string;
  readTime: string;
  introRomanUrdu: string;
  keyPoints: {
    heading: string;
    explanationRomanUrdu: string;
  }[];
  proTipRomanUrdu: string;
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
  secondaryCodeTitle?: string;
  secondaryCodeLanguage?: string;
  secondaryCodeSnippet?: string;
}

export interface ComparisonRow {
  feature: string;
  sqldelight: string;
  roomKmp: string;
}

export interface RoadmapMilestone {
  id: string;
  quarter: 'Q1 2027' | 'Q2 2027';
  phase: string;
  title: string;
  descriptionRomanUrdu: string;
  deliverable: string;
}

export const TARGET_METADATA: Record<
  TargetPlatform,
  {
    label: string;
    runtime: string;
    ktorEngine: string;
    dbDriver: string;
    uiFramework: string;
    diEntry: string;
    summaryRomanUrdu: string;
  }
> = {
  android: {
    label: 'Android (JVM / ART)',
    runtime: 'JVM Bytecode (Kotlin 2.x)',
    ktorEngine: 'ktor-client-okhttp',
    dbDriver: 'AndroidSqliteDriver / BundledSQLiteDriver',
    uiFramework: 'Jetpack Compose (100% Native Android UI)',
    diEntry: 'Application.onCreate() -> startKoin { androidContext(...) }',
    summaryRomanUrdu:
      'Android par KMP shared module seedha JVM library ki tarah compile hota hai. Zero overhead interop hota hai aur aap Jetpack Compose + Koin viewModelOf directly use kar sakte hain.',
  },
  ios: {
    label: 'iOS (Kotlin/Native)',
    runtime: 'Native ARM64 Binary (XCFramework)',
    ktorEngine: 'ktor-client-darwin (NSURLSession)',
    dbDriver: 'NativeSqliteDriver (SQLiter)',
    uiFramework: 'SwiftUI (ya Compose Multiplatform)',
    diEntry: 'KoinHelper.doInitKoin() in Swift App init()',
    summaryRomanUrdu:
      'iOS par Kotlin code LLVM ke zariye native ARM64 framework mein compile hota hai. Network calls Apple ke NSURLSession (Darwin engine) par chalti hain aur SKIE ke zariye StateFlows Swift async/await mein smoothly consume hote hain.',
  },
  desktop: {
    label: 'Desktop (JVM)',
    runtime: 'JVM (macOS, Windows, Linux)',
    ktorEngine: 'ktor-client-cio (Coroutine I/O)',
    dbDriver: 'JdbcSqliteDriver',
    uiFramework: 'Compose for Desktop',
    diEntry: 'main() -> startKoin { modules(appModules()) }',
    summaryRomanUrdu:
      'Desktop target par wahi shared Domain aur Data modules bina kisi rewrite ke run hote hain. Sirf JdbcSqliteDriver file path aur CIO engine bind karna hota hai, jis se internal admin tools aur desktop apps tezi se ship hote hain.',
  },
};

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'ui-layer',
    order: '01',
    name: 'Platform UI Layer',
    sharedPercent: 0,
    sourceSet: 'androidApp / iosApp / desktopApp',
    summaryRomanUrdu:
      'Yeh layer har platform par native rakhi jati hai (Android par Jetpack Compose, iOS par SwiftUI) taake user experience 100% native feel de. Agar aap Compose Multiplatform chunein to yahan bhi 70–90% UI share ho sakti hai, lekin 80%+ business-logic strategy mein UI ko platform-native rakhna production mein sabse safe hota hai.',
    responsibilities: [
      'Screen navigation, animations, aur OS-specific gestures (Apple HIG / Material 3)',
      'Shared ViewModel / StateFlow ko observe karke UI render karna',
      'User actions ko shared intents/methods ke zariye Presentation layer tak bhejna',
    ],
    platformNotes: {
      android: {
        engineOrTool: 'Jetpack Compose + collectAsStateWithLifecycle()',
        detailRomanUrdu: 'Lifecycle-aware collection se battery aur memory leak nahi hoti.',
      },
      ios: {
        engineOrTool: 'SwiftUI + SKIE Observing / .task',
        detailRomanUrdu: 'SwiftUI mein StateFlow ko for-await loop se observe karke @Published / @Observable update kiya jata hai.',
      },
      desktop: {
        engineOrTool: 'Compose Desktop + WindowState',
        detailRomanUrdu: 'Keyboard shortcuts, multi-window support aur system tray ke sath shared state connect hota hai.',
      },
    },
    codeTitle: 'SwiftUI + Jetpack Compose consuming shared StateFlow',
    codeLanguage: 'swift',
    codeSnippet: `// iOS (SwiftUI) — SKIE ke zariye shared StateFlow observe karna
struct OrdersView: View {
    @StateObject private var observer = OrdersObserver()

    var body: some View {
        List(observer.state.orders, id: \\.id) { order in
            OrderRow(order: order)
        }
        .task { await observer.startObserving() }
    }
}

// Android (Jetpack Compose)
@Composable
fun OrdersScreen(viewModel: OrdersViewModel = koinViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    OrdersList(orders = state.orders)
}`,
  },
  {
    id: 'presentation-layer',
    order: '02',
    name: 'Shared Presentation & StateFlow',
    sharedPercent: 85,
    sourceSet: 'commonMain/presentation',
    summaryRomanUrdu:
      'Yahan aapke shared ViewModels (AndroidX Lifecycle KMP ViewModel ya custom StateHolder), UI State data classes, aur Coroutine StateFlows rehte hain. Android aur iOS dono bilkul same screen logic, validation, pagination, aur loading/error states share karte hain.',
    responsibilities: [
      'Unidirectional Data Flow (UDF): StateFlow<UiState> expose karna',
      'One-time UI events (Toast, Navigation) ke liye SharedFlow ya Channel use karna',
      'Coroutine scopes aur cancellation ko platform-safe tareeqe se manage karna',
    ],
    platformNotes: {
      android: {
        engineOrTool: 'androidx.lifecycle:lifecycle-viewmodel (KMP)',
        detailRomanUrdu: 'Standard Android ViewModelStoreOwner ke sath automatically bind ho jata hai.',
      },
      ios: {
        engineOrTool: 'SKIE + ViewModel lifecycle wrapper',
        detailRomanUrdu: 'Swift mein ViewModel deinit hone par clear() call karna zaroori hota hai taake coroutines cancel hon.',
      },
      desktop: {
        engineOrTool: 'CoroutineScope(Dispatchers.Main.immediate)',
        detailRomanUrdu: 'Swing/AWT main dispatcher ke sath seamless state updates deta hai.',
      },
    },
    codeTitle: 'Shared OrdersViewModel.kt (commonMain)',
    codeLanguage: 'kotlin',
    codeSnippet: `class OrdersViewModel(
    private val observeOrders: ObserveOrdersUseCase,
    private val syncOrders: SyncOrdersUseCase
) : ViewModel() {

    private val _uiState = MutableStateFlow(OrdersUiState(isLoading = true))
    val uiState: StateFlow<OrdersUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            observeOrders().collect { items ->
                _uiState.update { it.copy(isLoading = false, orders = items) }
            }
        }
    }

    fun refresh() = viewModelScope.launch {
        _uiState.update { it.copy(isSyncing = true, error = null) }
        syncOrders()
            .onFailure { err -> _uiState.update { it.copy(error = err.message) } }
        _uiState.update { it.copy(isSyncing = false) }
    }
}`,
  },
  {
    id: 'domain-layer',
    order: '03',
    name: 'Clean Domain Layer',
    sharedPercent: 100,
    sourceSet: 'commonMain/domain',
    summaryRomanUrdu:
      'Yeh architecture ka dil hai — 100% pure Kotlin! Is mein na Android imports hote hain, na Ktor, aur na hi SQLDelight. Sirf business entities, Repository interfaces, aur UseCases rehte hain. Iski wajah se unit tests milliseconds mein run hote hain aur business rules kabhi break nahi hote.',
    responsibilities: [
      'Pure Kotlin Domain Models (immutable data classes aur value objects)',
      'Repository Interfaces (Data layer ke liye contract define karna)',
      'Single-responsibility UseCases (e.g., CalculateCheckoutTotalUseCase)',
    ],
    platformNotes: {
      android: {
        engineOrTool: '100% Pure Kotlin (Zero Android SDK)',
        detailRomanUrdu: 'Pure JVM unit tests fast execute hote hain bina Robolectric ke.',
      },
      ios: {
        engineOrTool: '100% Pure Kotlin -> Clean Swift Types',
        detailRomanUrdu: 'Immutable Kotlin data classes Swift mein value-like clean classes ke tor par export hoti hain.',
      },
      desktop: {
        engineOrTool: '100% Shared Business Rules',
        detailRomanUrdu: 'Mobile aur Desktop par calculation aur validation bilkul identical rehti hai.',
      },
    },
    codeTitle: 'Pure Domain Contract & UseCase (commonMain)',
    codeLanguage: 'kotlin',
    codeSnippet: `// Domain Entity — Pure Kotlin
data class Order(
    val id: String,
    val totalCents: Long,
    val status: OrderStatus
)

enum class OrderStatus { PENDING, CONFIRMED, DELIVERED }

// Repository Contract
interface OrderRepository {
    fun observeOrders(): Flow<List<Order>>
    suspend fun syncFromRemote(): Result<Unit>
}

// UseCase
class ObserveOrdersUseCase(private val repo: OrderRepository) {
    operator fun invoke(): Flow<List<Order>> =
        repo.observeOrders().map { list ->
            list.sortedByDescending { it.status == OrderStatus.PENDING }
        }
}`,
  },
  {
    id: 'data-layer',
    order: '04',
    name: 'Data Layer (Ktor + SQLDelight / Room)',
    sharedPercent: 95,
    sourceSet: 'commonMain/data',
    summaryRomanUrdu:
      'Data layer 95% shared hoti hai. Ktor HTTP calls karta hai, kotlinx.serialization JSON parse karta hai, aur SQLDelight (ya Room KMP) local SQLite database mein cache save karta hai. UI hamesha local DB ke Flow ko observe karti hai (Offline-First Single Source of Truth).',
    responsibilities: [
      'Ktor HttpClient ke zariye REST/GraphQL API communication',
      'DTOs ko Domain Models mein map karna (mappers)',
      'SQLDelight / Room KMP se reactive offline persistence aur migrations',
    ],
    platformNotes: {
      android: {
        engineOrTool: 'OkHttp Engine + AndroidSqliteDriver',
        detailRomanUrdu: 'OkHttp connection pooling aur Android encrypted storage support ke sath.',
      },
      ios: {
        engineOrTool: 'Darwin Engine + NativeSqliteDriver',
        detailRomanUrdu: 'Apple ATS (App Transport Security) aur background URLSession support karta hai.',
      },
      desktop: {
        engineOrTool: 'CIO Engine + JdbcSqliteDriver',
        detailRomanUrdu: 'Local user app-data directory mein SQLite file store hoti hai.',
      },
    },
    codeTitle: 'Offline-First Repository Implementation (commonMain)',
    codeLanguage: 'kotlin',
    codeSnippet: `class OrderRepositoryImpl(
    private val api: OrderApiService,
    private val db: AppDatabase,
    private val ioDispatcher: CoroutineDispatcher
) : OrderRepository {

    override fun observeOrders(): Flow<List<Order>> =
        db.orderQueries.selectAll()
            .asFlow()
            .mapToList(ioDispatcher)
            .map { rows -> rows.map { it.toDomain() } }

    override suspend fun syncFromRemote(): Result<Unit> = runCatching {
        val remoteDtos = api.fetchOrders()
        db.transaction {
            remoteDtos.forEach { dto ->
                db.orderQueries.upsertOrder(dto.id, dto.totalCents, dto.status)
            }
        }
    }
}`,
  },
  {
    id: 'di-interop',
    order: '05',
    name: 'Koin DI & Expect/Actual Bridge',
    sharedPercent: 80,
    sourceSet: 'commonMain + platformMain',
    summaryRomanUrdu:
      'Koin poore shared graph ko wire karta hai. Jo cheezein platform-specific hoti hain (jaise SQLDelight SqlDriver ya Ktor HttpClientEngine), unhein platformModule() provide karta hai. Baqi sab repositories, use cases, aur ViewModels commonModule() mein register hote hain.',
    responsibilities: [
      'commonModule: API services, Repositories, UseCases, aur ViewModels bind karna',
      'platformModule: Har target ka native driver, engine, aur secure storage inject karna',
      'iOS ke liye KoinHelper object expose karna taake Swift app launch par DI start ho sake',
    ],
    platformNotes: {
      android: {
        engineOrTool: 'koin-android + koin-androidx-compose',
        detailRomanUrdu: 'androidContext(this@MyApp) pass karke Android Context inject hota hai.',
      },
      ios: {
        engineOrTool: 'KoinHelper.doInitKoin() + KoinComponent',
        detailRomanUrdu: 'Swift side par dependencies clean helper functions ke zariye resolve hoti hain.',
      },
      desktop: {
        engineOrTool: 'koin-core + koin-compose',
        detailRomanUrdu: 'Desktop main() function se lightweight Koin container start hota hai.',
      },
    },
    codeTitle: 'Koin Shared & Platform Modules (commonMain / iosMain)',
    codeLanguage: 'kotlin',
    codeSnippet: `// commonMain/di/AppModules.kt
expect fun platformModule(): Module

val networkModule = module {
    single { createHttpClient(engine = get()) }
    singleOf(::OrderApiService)
}

val dataModule = module {
    single { AppDatabase(driver = get()) }
    singleOf(::OrderRepositoryImpl) bind OrderRepository::class
}

val domainModule = module {
    factoryOf(::ObserveOrdersUseCase)
    factoryOf(::SyncOrdersUseCase)
    viewModelOf(::OrdersViewModel)
}

fun appModules() = listOf(platformModule(), networkModule, dataModule, domainModule)`,
  },
];

export const NOTE_SECTIONS: NoteSection[] = [
  {
    id: 'sec-architecture',
    number: '01',
    category: 'architecture',
    title: 'Multiplatform Architecture & 80%+ Code Sharing Strategy',
    subtitle: 'Android, iOS aur Desktop par production apps ko modular tareeqe se scale karne ka blueprint',
    readTime: '6 min read',
    introRomanUrdu:
      'Kotlin Multiplatform (KMP) ka asli maqsad "Write Once, Run Everywhere" UI banana nahi hai balkay "Write Business Logic Once, Render Native Everywhere" hai. Q1–Q2 2027 ki modern enterprise architecture mein hum 80%+ domain, networking, offline storage, aur state management ko `commonMain` mein rakhte hain, jabke Android par Jetpack Compose aur iOS par SwiftUI use karke zero compromise native UX dete hain.',
    keyPoints: [
      {
        heading: '1. Source Sets Structure (commonMain vs Targets)',
        explanationRomanUrdu:
          'Gradle project mein `shared` module ke andar `commonMain` sabse ahem folder hota hai jahan pure Kotlin code likha jata hai. Platform-specific code sirf `androidMain`, `iosMain` (iosArm64, iosSimulatorArm64), aur `desktopMain` mein jata hai. Intermediate source set `appleMain` ya `nativeMain` bana kar code duplication mazeed kam ki ja sakti hai.',
      },
      {
        heading: '2. 80%+ Code Sharing Kaise Achieve Hota Hai?',
        explanationRomanUrdu:
          'Ek real production app mein 20–25% code UI layouts aur platform permissions ka hota hai, jabke 75–85% code API calls, caching, offline sync, validation, analytics, aur ViewModel state logic hota hai. Jab aap Data + Domain + Presentation StateFlow ko `commonMain` mein le aate hain, to bugs ek jagah fix hote hain aur dono platforms par ek sath deploy hote hain.',
      },
      {
        heading: '3. Expect / Actual vs Interface Injection',
        explanationRomanUrdu:
          'Chhoti platform utilities (jaise `PlatformName` ya `UUID`) ke liye `expect`/`actual` use karein, lekin bade components (Database Driver, Secure Keystore, Biometrics) ke liye `commonMain` mein Interface banayein aur har platform par Koin ke zariye uski implementation inject karein. Is se unit testing bahut aasan ho jati hai.',
      },
    ],
    proTipRomanUrdu:
      'Multi-module KMP project mein ek giant `:shared` module banane ke bajaye feature modules (`:core:network`, `:core:database`, `:feature:orders`) banayein aur sirf ek umbrella `:sharedKit` module iOS XCFramework ke liye export karein. Is se Xcode build time 3x fast rehta hai.',
    codeTitle: 'build.gradle.kts — KMP Targets & Umbrella Framework Setup',
    codeLanguage: 'kotlin',
    codeSnippet: `kotlin {
    androidTarget {
        compilations.all { kotlinOptions { jvmTarget = "17" } }
    }
    jvm("desktop")

    listOf(iosArm64(), iosSimulatorArm64()).forEach { iosTarget ->
        iosTarget.binaries.framework {
            baseName = "SharedKit"
            isStatic = true
            // Umbrella module export for Swift
            export(projects.core.domain)
            export(projects.feature.orders)
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation(libs.kotlinx.coroutines.core)
            implementation(libs.kotlinx.serialization.json)
            implementation(libs.ktor.client.core)
            implementation(libs.koin.core)
        }
        androidMain.dependencies {
            implementation(libs.ktor.client.okhttp)
            implementation(libs.sqldelight.android.driver)
        }
        iosMain.dependencies {
            implementation(libs.ktor.client.darwin)
            implementation(libs.sqldelight.native.driver)
        }
        val desktopMain by getting {
            dependencies {
                implementation(libs.ktor.client.cio)
                implementation(libs.sqldelight.sqlite.driver)
            }
        }
    }
}`,
  },
  {
    id: 'sec-domain-flow',
    number: '02',
    category: 'domain-flow',
    title: 'Clean Domain Layer & Coroutine StateFlows',
    subtitle: 'Pure Kotlin UseCases, Unidirectional Data Flow (UDF), aur multiplatform concurrency',
    readTime: '5 min read',
    introRomanUrdu:
      'Clean Architecture ka sabse bada faida yeh hai ke aapka Domain Layer kisi framework ka mohtaj nahi hota. KMP mein Domain Layer 100% `commonMain` mein likha jata hai. State management ke liye `StateFlow` aur `SharedFlow` use kiye jate hain taake Android, iOS aur Desktop bilkul ek hi state machine ko follow karein.',
    keyPoints: [
      {
        heading: '1. Pure Domain Entities & UseCases',
        explanationRomanUrdu:
          'Domain models mein `@Serializable` ya `@Entity` annotations lagane se parhez karein. Network DTOs aur Database Entities alag rakhein aur mapper functions (`toDomain()`) likhein. Is se agar kal API ka JSON badalta hai to aapki UI ya business logic bilkul mutasir nahi hoti.',
      },
      {
        heading: '2. StateFlow (State) vs SharedFlow (One-Time Events)',
        explanationRomanUrdu:
          'Screen ka data (loading, list, error message) hamesha `StateFlow<UiState>` mein rakhein kyunke yeh hamesha latest value hold karta hai. Navigation triggers ya snackbar events ke liye `Channel` + `receiveAsFlow()` ya `SharedFlow` use karein taake screen rotation par event dobara fire na ho.',
      },
      {
        heading: '3. Coroutine Dispatchers Multiplatform Mein',
        explanationRomanUrdu:
          'Note: Purane KMP versions mein `Dispatchers.IO` `commonMain` mein available nahi tha, lekin modern `kotlinx-coroutines` (1.8+) mein `Dispatchers.IO` `commonMain` par natively supported hai! Phir bhi Koin se `CoroutineDispatcher` inject karna best practice hai taake tests mein `StandardTestDispatcher` pass kiya ja sake.',
      },
    ],
    proTipRomanUrdu:
      'iOS par `MutableStateFlow` ko direct expose kabhi na karein; hamesha `.asStateFlow()` se read-only `StateFlow` return karein aur state updates ke liye `_uiState.update { it.copy(...) }` use karein taake thread-safety guaranteed rahe.',
    codeTitle: 'Unidirectional Data Flow (State + Intent + Effect)',
    codeLanguage: 'kotlin',
    codeSnippet: `data class CheckoutUiState(
    val items: List<CartItem> = emptyList(),
    val subtotalCents: Long = 0L,
    val isSubmitting: Boolean = false,
    val errorMessage: String? = null
)

sealed interface CheckoutEffect {
    data class NavigateToReceipt(val orderId: String) : CheckoutEffect
    data class ShowToast(val message: String) : CheckoutEffect
}

class CheckoutViewModel(
    private val submitOrder: SubmitOrderUseCase,
    private val ioDispatcher: CoroutineDispatcher
) : ViewModel() {

    private val _state = MutableStateFlow(CheckoutUiState())
    val state: StateFlow<CheckoutUiState> = _state.asStateFlow()

    private val _effects = Channel<CheckoutEffect>(Channel.BUFFERED)
    val effects: Flow<CheckoutEffect> = _effects.receiveAsFlow()

    fun onPlaceOrder() {
        viewModelScope.launch {
            _state.update { it.copy(isSubmitting = true, errorMessage = null) }
            val result = withContext(ioDispatcher) { submitOrder(_state.value.items) }
            result.fold(
                onSuccess = { orderId ->
                    _state.update { it.copy(isSubmitting = false) }
                    _effects.send(CheckoutEffect.NavigateToReceipt(orderId))
                },
                onFailure = { error ->
                    _state.update { it.copy(isSubmitting = false, errorMessage = error.message) }
                }
            )
        }
    }
}`,
  },
  {
    id: 'sec-ktor',
    number: '03',
    category: 'ktor',
    title: 'Ktor Networking (Multiplatform HTTP Client)',
    subtitle: 'Retrofit ka multiplatform badal: Engines, Serialization, Auth Refresh, aur Safe Error Handling',
    readTime: '6 min read',
    introRomanUrdu:
      'Android developers Retrofit ke aadi hote hain, lekin Retrofit JVM reflection par chalta hai is liye iOS par kaam nahi karta. KMP mein **Ktor Client** industry standard hai kyunke yeh 100% Kotlin Coroutines par bana hai aur har platform ke native HTTP stack ko as an Engine use karta hai.',
    keyPoints: [
      {
        heading: '1. Platform Engines ka Architecture',
        explanationRomanUrdu:
          'Aap `commonMain` mein sirf ek `HttpClient(engine)` banate hain. Runtime par Android `OkHttp` engine deta hai, iOS `Darwin` engine deta hai (jo Apple ke NSURLSession aur SSL pinning ko support karta hai), aur Desktop `CIO` (Coroutine-based I/O) engine use karta hai.',
      },
      {
        heading: '2. Plugins: ContentNegotiation, Auth & Logging',
        explanationRomanUrdu:
          'Ktor mein features ko Plugins kehte hain: `ContentNegotiation` ke andar `kotlinx.serialization` JSON (`ignoreUnknownKeys = true`) lagate hain taake backend naye fields bheje to app crash na ho. `Auth` plugin automatically Bearer token attach aur 401 par refresh token flow handle kar leta hai.',
      },
      {
        heading: '3. Safe API Wrapper & Exception Handling',
        explanationRomanUrdu:
          'Ktor `expectSuccess = true` karne par 4xx aur 5xx responses par `ClientRequestException` / `ServerResponseException` throw karta hai, jabke internet na hone par `IOException` aata hai. Ek central `safeApiCall` helper likhna zaroori hai jo in exceptions ko clean `NetworkError` sealed class mein convert kare.',
      },
    ],
    proTipRomanUrdu:
      'JSON parsing mein hamesha `ignoreUnknownKeys = true` aur `isLenient = true` configure karein. Aur `HttpClient` ko Koin mein `single` rakhein—har API call par naya `HttpClient` banana memory aur socket leaks paida karta hai.',
    codeTitle: 'Ktor HttpClient Factory & Safe API Service (commonMain)',
    codeLanguage: 'kotlin',
    codeSnippet: `fun createHttpClient(
    engine: HttpClientEngine,
    tokenStore: TokenStorage
): HttpClient = HttpClient(engine) {
    expectSuccess = true

    install(ContentNegotiation) {
        json(Json {
            ignoreUnknownKeys = true
            explicitNulls = false
        })
    }

    install(HttpTimeout) {
        requestTimeoutMillis = 15_000
        connectTimeoutMillis = 10_000
    }

    install(Auth) {
        bearer {
            loadTokens {
                val tokens = tokenStore.getTokens() ?: return@loadTokens null
                BearerTokens(tokens.accessToken, tokens.refreshToken)
            }
            refreshTokens {
                val refreshed = tokenStore.refreshAccessToken()
                refreshed?.let { BearerTokens(it.accessToken, it.refreshToken) }
            }
        }
    }

    install(Logging) {
        level = LogLevel.HEADERS
    }
}`,
    secondaryCodeTitle: 'Safe Error Mapping Helper',
    secondaryCodeLanguage: 'kotlin',
    secondaryCodeSnippet: `sealed interface NetworkError {
    data object NoInternet : NetworkError
    data class Http(val code: Int, val message: String) : NetworkError
    data object Serialization : NetworkError
}

suspend inline fun <reified T> safeGet(
    client: HttpClient,
    url: String
): Result<T> = try {
    Result.success(client.get(url).body<T>())
} catch (e: ResponseException) {
    Result.failure(Exception("HTTP \${e.response.status.value}"))
} catch (e: Exception) {
    Result.failure(e)
}`,
  },
  {
    id: 'sec-persistence',
    number: '04',
    category: 'persistence',
    title: 'SQLDelight vs Room KMP (Offline Persistence)',
    subtitle: 'Type-safe SQL queries, Reactive Flows, Migrations, aur Single Source of Truth caching',
    readTime: '7 min read',
    introRomanUrdu:
      'Production mobile apps sirf online nahi chaltin—user ko subway ya slow network par bhi instant data dikhna chahiye. KMP mein offline persistence ke do top options hain: **SQLDelight** (SQL-first approach, mature aur multi-target) aur **Room KMP 2.7+** (Annotation-first approach, Android devs ke liye familiar).',
    keyPoints: [
      {
        heading: '1. SQLDelight Kaise Kaam Karta Hai?',
        explanationRomanUrdu:
          'SQLDelight mein aap `.sq` files mein asli SQL likhte hain (`CREATE TABLE`, `SELECT`, `INSERT`). Compile time par plugin aapki SQL syntax verify karta hai aur type-safe Kotlin functions generate karta hai. `coroutines-extensions` ke sath aap kisi bhi query par `.asFlow().mapToList()` laga kar live database updates sun sakte hain.',
      },
      {
        heading: '2. Room KMP (2.7+) Architecture',
        explanationRomanUrdu:
          'Google ne Room ko ab official KMP support de diya hai. Is mein `@Database` class ke upar `@ConstructedBy(AppDatabaseConstructor::class)` lagana hota hai (KSP codegen ke liye) aur `BundledSQLiteDriver()` use hota hai taake Android aur iOS par bilkul same SQLite version chale.',
      },
      {
        heading: '3. Offline-First Sync & Migrations',
        explanationRomanUrdu:
          'Chahe SQLDelight ho ya Room, rule same hai: UI kabhi direct network response render nahi karti. Network se data aa kar local DB mein save hota hai, aur DB ka `Flow` automatically UI ko update karta hai. Schema changes ke liye `.sqm` migration files (SQLDelight) ya `Migration(1, 2)` test karna laazmi hai.',
      },
    ],
    proTipRomanUrdu:
      'Agar aap complex reporting queries, JOINs, ya desktop + iOS + Android par zero-reflection speed chahte hain to **SQLDelight** best hai. Agar aapki team ke paas pehle se Android Room DAOs maujood hain aur migrate kar rahi hai to **Room KMP** time bachata hai.',
    codeTitle: 'SQLDelight Schema (.sq) + Reactive Query Flow',
    codeLanguage: 'sql',
    codeSnippet: `-- commonMain/sqldelight/com/app/db/Order.sq
CREATE TABLE OrderEntity (
    id TEXT NOT NULL PRIMARY KEY,
    customerName TEXT NOT NULL,
    totalCents INTEGER NOT NULL,
    status TEXT NOT NULL,
    updatedAtEpochMs INTEGER NOT NULL
);

selectAll:
SELECT * FROM OrderEntity
ORDER BY updatedAtEpochMs DESC;

upsertOrder:
INSERT OR REPLACE INTO OrderEntity(id, customerName, totalCents, status, updatedAtEpochMs)
VALUES (?, ?, ?, ?, ?);`,
    secondaryCodeTitle: 'Room KMP (Alternative Setup in commonMain)',
    secondaryCodeLanguage: 'kotlin',
    secondaryCodeSnippet: `@Database(entities = [OrderRoomEntity::class], version = 1)
@ConstructedBy(AppDatabaseConstructor::class)
abstract class AppRoomDatabase : RoomDatabase() {
    abstract fun orderDao(): OrderDao
}

// KSP auto-generates actual object AppDatabaseConstructor
expect object AppDatabaseConstructor : RoomDatabaseConstructor<AppRoomDatabase> {
    override fun initialize(): AppRoomDatabase
}`,
  },
  {
    id: 'sec-koin',
    number: '05',
    category: 'koin',
    title: 'Koin Dependency Injection & StateFlow Wiring',
    subtitle: 'Dagger/Hilt ke baghair pure Kotlin DI, ViewModel injection, aur iOS bootstrap helper',
    readTime: '5 min read',
    introRomanUrdu:
      'Android par Dagger/Hilt bohot mashhoor hai, lekin woh Java annotation processing aur JVM bytecode par depend karta hai—is liye iOS par nahi chalta. **Koin** 100% Kotlin mein likha gaya lightweight DI framework hai jo `commonMain` mein poora dependency graph bana deta hai.',
    keyPoints: [
      {
        heading: '1. Constructor DSL (singleOf, factoryOf, viewModelOf)',
        explanationRomanUrdu:
          'Modern Koin mein aapko manually `get()` likhne ki zaroorat nahi padti. `singleOf(::OrderRepositoryImpl) bind OrderRepository::class` automatically constructor parameters resolve kar leta hai aur compile-time readability behtar hoti hai.',
      },
      {
        heading: '2. Platform Modules ka Pattern',
        explanationRomanUrdu:
          '`commonMain` mein `expect fun platformModule(): Module` declare karein. Android mein yeh `AndroidSqliteDriver` aur `OkHttp.create()` provide karega, jabke iOS mein `NativeSqliteDriver` aur `Darwin.create()` dega. Baqi poora app graph 100% common rehta hai.',
      },
      {
        heading: '3. iOS aur Android par Koin Initialization',
        explanationRomanUrdu:
          'Android mein `Application.onCreate()` ke andar `startKoin { androidContext(this@App); modules(appModules()) }` call hota hai. iOS mein `iosMain` ke andar ek `KoinHelper` object banaya jata hai jo `doInitKoin()` expose karta hai, jise Swift `AppDelegate` ya `@main App.init()` mein ek baar call karta hai.',
      },
    ],
    proTipRomanUrdu:
      'Production mein deploy karne se pehle unit test mein `appModules().forEach { it.verify() }` (Koin Verify API) zaroor chalayein. Is se missing dependency errors runtime crash ke bajaye CI pipeline mein hi pakde jate hain.',
    codeTitle: 'iOS KoinHelper.kt (iosMain) & Swift Bootstrapping',
    codeLanguage: 'kotlin',
    codeSnippet: `// iosMain/di/KoinHelper.kt
object KoinHelper : KoinComponent {
    private val ordersViewModel: OrdersViewModel by inject()

    fun getOrdersViewModel(): OrdersViewModel = ordersViewModel
}

fun initKoin() {
    startKoin {
        modules(appModules())
    }
}

// Swift App Entry Point (iOSApp.swift)
/*
@main
struct iOSApp: App {
    init() {
        KoinHelperKt.doInitKoin()
    }
    var body: some Scene { WindowGroup { ContentView() } }
}
*/`,
  },
  {
    id: 'sec-ios-interop',
    number: '06',
    category: 'ios-interop',
    title: 'iOS Interop, SKIE & Kotlin/Native Deep Dive',
    subtitle: 'Kotlin flows ko Swift async/await aur SwiftUI mein seamlessly consume karne ka modern tareeqa',
    readTime: '7 min read',
    introRomanUrdu:
      'KMP ka sabse critical hissa **iOS Interop** hai. Kotlin/Native aapke code ko Objective-C header ke zariye Swift ko deta hai. Raw Objective-C interop mein kuch limitations hoti hain (jaise `sealed class` exhaustiveness khatam ho jana ya `Flow` ka Swift `AsyncSequence` na banna). Q1–Q2 2027 mein **SKIE** (Touchlab) aur **KMP-NativeCoroutines** is masle ko 100% solve karte hain.',
    keyPoints: [
      {
        heading: '1. Raw Kotlin-Swift Friction kya Hoti Hai?',
        explanationRomanUrdu:
          'Bina SKIE ke jab aap `StateFlow<UiState>` Swift ko dete hain to Swift ko sirf `Kotlinx_coroutines_coreStateFlow` milta hai aur generic type `UiState` erase ho jata hai! Isi tarah `suspend` functions completion handlers mein convert hote hain aur cancellation automatically handle nahi hoti.',
      },
      {
        heading: '2. SKIE (Swift Kotlin Interface Enhancer) ka Jaadu',
        explanationRomanUrdu:
          'SKIE ek Gradle plugin hai jo build time par Swift wrapper code generate karta hai. Is ke 3 zabardast faide hain: (a) `StateFlow<T>` seedha Swift `AsyncSequence` ban jata hai (`for await state in vm.uiState`), (b) Kotlin `sealed class/interface` asli Swift `enum` ban jate hain taake `switch` exhaustive ho, aur (c) `suspend` functions structured Swift cancellation support karte hain.',
      },
      {
        heading: '3. New Kotlin/Native Memory Manager & XCFramework',
        explanationRomanUrdu:
          'Purane KMP mein `freeze()` aur `InvalidMutabilityException` ka dard hota tha—ab New Memory Manager ke baad GC + Swift ARC bridge automatic hai aur koi freezing nahi hai. Distribution ke liye `./gradlew assembleSharedKitXCFramework` chalayein aur Swift Package Manager (SPM) se iOS app mein link karein.',
      },
    ],
    proTipRomanUrdu:
      'iOS par har `ViewModel` ke liye ek chhota Swift `@Observable` wrapper class banayein jo `.task { for await state in vm.uiState { self.state = state } }` chalaye aur `deinit` par `vm.onCleared()` call kare. Is se SwiftUI previews aur memory cleanup 100% clean rehte hain.',
    codeTitle: 'SKIE-Enabled Swift Consumption (Sealed Enum + StateFlow)',
    codeLanguage: 'swift',
    codeSnippet: `// Kotlin sealed interface automatically Swift enum ban jata hai with SKIE:
// Kotlin: sealed interface AuthState { data object Loading; data class LoggedIn(val user: String) }

@MainActor
final class OrdersObserver: ObservableObject {
    private let viewModel = KoinHelper.shared.getOrdersViewModel()
    @Published var state = OrdersUiState(isLoading: true, orders: [], isSyncing: false, error: nil)

    func startObserving() async {
        // SKIE StateFlow ko direct Swift AsyncSequence bana deta hai
        for await newState in viewModel.uiState {
            self.state = newState
        }
    }

    deinit {
        viewModel.clear()
    }
}`,
  },
];

export const DB_COMPARISON: ComparisonRow[] = [
  {
    feature: 'Design Philosophy',
    sqldelight: 'SQL-First (.sq files se Kotlin generate hoti hai)',
    roomKmp: 'Annotation-First (@Entity, @Dao interfaces)',
  },
  {
    feature: 'Multiplatform Maturity',
    sqldelight: 'Bahut mature (Android, iOS, Desktop, JS/Wasm)',
    roomKmp: 'Modern (Room 2.7+ with BundledSQLiteDriver)',
  },
  {
    feature: 'Compile-Time Safety',
    sqldelight: 'SQL syntax aur column types build par verify hote hain',
    roomKmp: 'KSP ke zariye DAO queries compile time par check hoti hain',
  },
  {
    feature: 'Complex Queries & Joins',
    sqldelight: 'Raw SQL ki poori taqat, views aur triggers easy hain',
    roomKmp: 'Simple CRUD fast hai; complex joins mein boilerplate zyada',
  },
  {
    feature: 'Best Use Case (2027)',
    sqldelight: 'Greenfield KMP apps & shared Android/iOS/Desktop teams',
    roomKmp: 'Existing Android Room codebases ko KMP par port karna',
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    id: 'q1-1',
    quarter: 'Q1 2027',
    phase: 'Foundation',
    title: 'Gradle Version Catalog & Multi-Target Setup',
    descriptionRomanUrdu:
      'libs.versions.toml mein Kotlin 2.x, Ktor, SQLDelight, Koin aur Coroutines lock karein; commonMain, androidMain, iosMain aur desktopMain configure karein.',
    deliverable: 'Compiling shared umbrella module across 3 targets',
  },
  {
    id: 'q1-2',
    quarter: 'Q1 2027',
    phase: 'Domain & Data',
    title: 'Pure Domain Layer + Ktor Networking',
    descriptionRomanUrdu:
      'Domain entities, repository contracts aur UseCases likhein. Ktor HttpClient with OkHttp/Darwin/CIO engines aur kotlinx.serialization setup karein.',
    deliverable: '80%+ unit-tested shared domain & API layer',
  },
  {
    id: 'q1-3',
    quarter: 'Q1 2027',
    phase: 'Offline Persistence',
    title: 'SQLDelight / Room Offline Cache & SSOT',
    descriptionRomanUrdu:
      'Offline-first schema design karein, reactive Flow queries bind karein aur initial migration tests likhein.',
    deliverable: 'Zero-network offline read + background sync',
  },
  {
    id: 'q2-1',
    quarter: 'Q2 2027',
    phase: 'DI & State',
    title: 'Standardize Koin DI & Shared ViewModels',
    descriptionRomanUrdu:
      'commonModule + platformModule wire karein, ViewModel StateFlows finalize karein aur Koin verify() CI check add karein.',
    deliverable: 'Unified DI graph across Android, iOS, Desktop',
  },
  {
    id: 'q2-2',
    quarter: 'Q2 2027',
    phase: 'iOS Excellence',
    title: 'SKIE Integration & XCFramework SPM Pipeline',
    descriptionRomanUrdu:
      'SKIE plugin enable karein taake StateFlows Swift AsyncSequence ban jayein, aur GitHub Actions se automated XCFramework release karein.',
    deliverable: 'Production SwiftUI app consuming SharedKit',
  },
  {
    id: 'q2-3',
    quarter: 'Q2 2027',
    phase: 'Production Ship',
    title: 'Ship Android + iOS Apps with 80%+ Shared Code',
    descriptionRomanUrdu:
      'Crashlytics/Sentry multiplatform breadcrumbs attach karein, memory leak profiling karein aur Play Store + App Store par ship karein.',
    deliverable: 'Production release on Android & iOS',
  },
];

export function generateCompleteMarkdownNotes(): string {
  const header = `# 01 · Multiplatform Architecture · Q1 – Q2 2027
## Kotlin Multiplatform (KMP) Complete Notes (Roman Urdu)

**Focus:** Kotlin Multiplatform · Ktor · SQLDelight / Room KMP · Koin · Coroutine StateFlows · iOS Interop
**Goal:** Android, iOS aur Desktop targets par 80%+ shared business logic, domain aur data modules ke sath production apps ship karna.

---
`;

  const body = NOTE_SECTIONS.map((sec) => {
    const points = sec.keyPoints
      .map((p) => `### ${p.heading}\n${p.explanationRomanUrdu}`)
      .join('\n\n');

    const secondaryCode = sec.secondaryCodeSnippet
      ? `\n\n**${sec.secondaryCodeTitle}**\n\`\`\`${sec.secondaryCodeLanguage}\n${sec.secondaryCodeSnippet}\n\`\`\``
      : '';

    return `## ${sec.number}. ${sec.title}
*${sec.subtitle}*

${sec.introRomanUrdu}

${points}

> **Pro Tip:** ${sec.proTipRomanUrdu}

**${sec.codeTitle}**
\`\`\`${sec.codeLanguage}
${sec.codeSnippet}
\`\`\`${secondaryCode}

---`;
  }).join('\n\n');

  const roadmapText = `## 07. Q1 – Q2 2027 Execution Roadmap
${ROADMAP_MILESTONES.map(
  (m) => `- **[${m.quarter} · ${m.phase}] ${m.title}**: ${m.descriptionRomanUrdu} *(Deliverable: ${m.deliverable})*`
).join('\n')}`;

  return `${header}\n${body}\n\n${roadmapText}`;
}
