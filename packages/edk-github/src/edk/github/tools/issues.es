module edk.github.tools.issues;

import edk.github.effects.EdkGitHub;
import edk.github.errors.GitHubError;
import edk.github.issue.create_issue as create_issue_flow;
import edk.github.repo.is_valid_repo_ref;
import edk.github.types.{GitHubRepoRef, IssueDraft, IssueRef};

public tool create_issue(repo: GitHubRepoRef, draft: IssueDraft)
    -> IssueRef<GitHubRepoRef> ![EdkGitHub::issue_create<GitHubRepoRef>, Secret::read, Error<GitHubError>] {
    if !is_valid_repo_ref(repo) {
        return perform Error<GitHubError>::raise(GitHubError {
            code = "invalid_repo",
            message = "invalid GitHub repository reference",
        });
    }
    return create_issue_flow(repo, draft);
}
