package expo.modules.ankidroid

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val AUTHORITY = "com.ichi2.anki.flashcards"
private const val PERMISSION = "com.ichi2.anki.permission.READ_WRITE_DATABASE"

/** Responde cards pelo ContentProvider do AnkiDroid (colunas de FlashCardsContract.ReviewInfo). */
class AnkiDroidModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("AnkiDroid")

    Function("isInstalled") {
      context.packageManager.resolveContentProvider(AUTHORITY, 0) != null
    }

    AsyncFunction("requestPermission") { promise: Promise ->
      Permissions.askForPermissionsWithPermissionsManager(appContext.permissions, promise, PERMISSION)
    }

    AsyncFunction("answerCard") { noteId: String, ord: Int, ease: Int, timeMs: Double ->
      val answer = ContentValues().apply {
        put("note_id", noteId.toLong())
        put("ord", ord)
        put("answer_ease", ease)
        put("time_taken", timeMs.toLong())
      }
      context.contentResolver.update(Uri.parse("content://$AUTHORITY/schedule"), answer, null, null) > 0
    }
  }
}
