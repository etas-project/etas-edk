module edk.github.tools.prs;

import edk.github.effects.EdkGitHub;
import edk.github.errors.GitHubError;
import edk.github.pr.{comment_pr, get_pr, is_valid_branch_ref, is_valid_review_path, pull_request, review_comment};
import edk.github.repo.is_valid_repo_ref;
import edk.github.types.{BranchRef, CommentRef, GitHubRepoRef, GitHubResult, PullRequestRef, PullRequestSpec, ReviewCommentSpec, ReviewPath};

// Model schemas describe concrete inputs. Recheck their contents before a
// generic flow can request an action on the supplied repository.
flow checked_pr(repo: GitHubRepoRef, pr: PullRequestSpec<GitHubRepoRef, BranchRef, BranchRef>)
    -> PullRequestRef<GitHubRepoRef, BranchRef, BranchRef> ![Error<GitHubError>] {
    if !is_valid_repo_ref(repo)
        || pr.repo.owner != repo.owner
        || pr.repo.name != repo.name
        || pr.repo.api_host != repo.api_host
        || !is_valid_branch_ref(pr.head)
        || !is_valid_branch_ref(pr.base)
    {
        return perform Error<GitHubError>::raise(GitHubError {
            code = "invalid_pull_request",
            message = "invalid repository or branch for pull request",
        });
    }
    return match pull_request(repo, pr.number, pr.head, pr.base) {
        Ok(value) => value,
        Err(error) => perform Error<GitHubError>::raise(error),
    };
}

public tool comment_on_pr(repo: GitHubRepoRef, pr: PullRequestSpec<GitHubRepoRef, BranchRef, BranchRef>, comment: ReviewCommentSpec<ReviewPath>)
    -> CommentRef ![EdkGitHub::pr_comment<GitHubRepoRef, PullRequestRef<GitHubRepoRef, BranchRef, BranchRef>, ReviewPath>, Secret::read, Error<GitHubError>] {
    let target = checked_pr(repo, pr);
    if !is_valid_review_path(comment.path) {
        return perform Error<GitHubError>::raise(GitHubError {
            code = "invalid_review_path",
            message = "invalid GitHub review path",
        });
    }
    let review = match review_comment(comment.path, comment.line, comment.body) {
        Ok(value) => value,
        Err(error) => perform Error<GitHubError>::raise(error),
    };
    return comment_pr(repo, target, review);
}

public tool read_pr(repo: GitHubRepoRef, pr: PullRequestSpec<GitHubRepoRef, BranchRef, BranchRef>)
    -> GitHubResult<GitHubRepoRef> ![EdkGitHub::read<GitHubRepoRef>, Secret::read, Error<GitHubError>] {
    return get_pr(repo, checked_pr(repo, pr));
}
