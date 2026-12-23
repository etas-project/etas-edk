module edk.workspace.tools.files;

import edk.workspace.effects.EdkWorkspace;
import edk.workspace.errors.WorkspaceError;
import edk.workspace.files.{list, read, write};
import edk.workspace.types.{AtomicWriteOptions, WorkspaceEntry, WorkspaceRoot, WorkspaceRootPath};

public tool read_bytes(path: WorkspaceRootPath) -> bytes ![EdkWorkspace::read<WorkspaceRoot, WorkspaceRootPath>, Error<WorkspaceError>] {
    return read<WorkspaceRoot, WorkspaceRootPath>(path);
}

public tool write_bytes(path: WorkspaceRootPath, body: bytes, options: AtomicWriteOptions) -> unit ![EdkWorkspace::write<WorkspaceRoot, WorkspaceRootPath>, Error<WorkspaceError>] {
    write<WorkspaceRoot, WorkspaceRootPath>(path, body, options);
    return;
}

public tool list_files(path: WorkspaceRootPath) -> Array<WorkspaceEntry> ![EdkWorkspace::list<WorkspaceRoot, WorkspaceRootPath>, Error<WorkspaceError>] {
    return list<WorkspaceRoot, WorkspaceRootPath>(path);
}
