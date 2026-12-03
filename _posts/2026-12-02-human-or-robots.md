---
title: "What AI Can Teach Us About Human Learning"
date: 2026-12-02
published: true
---

One of the reasons I am fascinated by AI is that, by reading about it, I feel like I am learning about myself—or better yet, about the human mind. In this blog post, I want to share some thoughts on the connection between human education and how we teach AI models.

How do we learn most effectively? Should we constantly challenge ourselves with difficult tasks, or is there an optimal level of difficulty that helps us learn? And how can a teacher determine what a student is ready to learn next?

Interestingly, developmental psychology addresses these questions through a concept called the Zone of Proximal Development (ZPD), developed by [Lev Vygotsky (1978)](https://home.fau.edu/musgrove/web/vygotsky1978.pdf).

In short, ZPD is the difference between what a student can do independently and what they can do with the help of a more knowledgeable person (e.g., a teacher). In AI, we encounter a similar challenge in curriculum learning for reinforcement learning: how should a teacher model decide what tasks to present to a student model at different stages of its learning?

I came across this amazing paper called [In the ZONE: Measuring Difficulty and Progression in Curriculum Generation](https://openreview.net/forum?id=TJjaQEOK8a), where the authors draw on ZPD to address this very question mathematically. The ultimate goal is not simply to teach the student how to solve the tasks in its curriculum, but to improve its ability to solve previously unseen tasks.

Before getting into the mathematics, let's take a look at the conceptual framework of ZPD:

<figure>
  <img src="{{ '/assets/images/ZPD_framework.svg' | relative_url }}" alt="Zone of Proximal Development framework" style="width: min(100%, 620px); height: auto; display: block; margin: 0 auto;">
  <figcaption>Illustration of the Zone of Proximal Development (adapted from Vygotsky, 1978).</figcaption>
</figure>

According to ZPD, if a task is too easy, it adds little value to the student's development. Likewise, if a task is too difficult, the student may not be able to learn from it. The authors build on this idea by considering two factors: (1) **difficulty** and (2) **progression**. Difficulty tells us how challenging a task is for the student, while progression reflects how much the student's model parameters change through learning.

But why do we need progression if we already know the difficulty of a task? Well, take learning algebra as an example. Solving ten challenging problems of the same type might help you learn a new concept, but solving another hundred may teach you almost nothing. The type of problem remains the same, but its learning value decreases. This is precisely what progression attempts to capture.

Now comes the interesting part: how can we formulate this teaching objective mathematically?

The goal is to train a teacher model that helps a student model achieve its "full potential." If we represent the teacher as a probability distribution over tasks, then the objective is to find the distribution that maximizes the student's probability of success on previously unseen tasks.

$$
\max_{\chi_\phi(C^{\mathrm{curr}})}
\mathbb{E}_{c^{\mathrm{curr}}\sim\chi_\phi(\cdot)}
\left[
p(R^{\mathrm{test}}=1 \mid C^{\mathrm{test}},
C^{\mathrm{curr}}=c^{\mathrm{curr}},\theta^{\mathrm{curr}})
\right]
$$

where:

- $\chi_\phi$: The teacher's task generation distribution, parameterized by $\phi$.
- $C^{\mathrm{curr}}$: The random variable representing the current training task.
- $c^{\mathrm{curr}}$: A specific training task sampled from the teacher's distribution.
- $\theta^{\mathrm{curr}}$: The student's current model parameters.
- $C^{\mathrm{test}}$: The test task.
- $R^{\mathrm{test}}=1$: The event that the student successfully solves the test task.

In other words, the teacher learns what to teach, while the student learns how to solve the tasks presented to it.

Through a series of mathematical derivations, the authors obtain the following lower bound on the teacher's objective:

$$
\begin{aligned}
&\geq \max_{\chi_\phi(C^{\mathrm{curr}})}
\mathbb{E}_{c^{\mathrm{curr}}\sim\chi_\phi(\cdot)}
\Bigg[
\sum_{r^{\mathrm{curr}}\in R}
\int_{\theta^*\in\Theta^*}
\\[6pt]
&\quad \underbrace{p(R^{\mathrm{test}}=1\mid C^{\mathrm{test}},\theta^*)}_{\text{Test-time success}}
\\[6pt]
&\quad \times \color{blue}{\underbrace{p(\theta^*\mid r^{\mathrm{curr}},c^{\mathrm{curr}},\theta^{\mathrm{curr}})}_{\text{Learning progression (GRAD)}}}
\\[6pt]
&\quad \times \color{red}{\underbrace{p(r^{\mathrm{curr}}\mid c^{\mathrm{curr}},\theta^{\mathrm{curr}})}_{\text{Task difficulty (REJECT)}}}
\,d\theta^*
\Bigg]
\end{aligned}
$$

where:

- $r^{\mathrm{curr}}$: The student's reward on the current training task.
- $R$: The set of possible rewards.
- $\theta^*$: Optimal student parameters for test-time performance.
- $\Theta^*$: The set of all globally optimal student parameters.

To put this formulation into practice, the authors introduce two mechanisms: **REJECT**, which filters out tasks of inappropriate difficulty, and **GRAD**, which uses the student's gradient norm as a proxy for learning progression.

We started with a seemingly simple teaching objective and arrived at three distinct factors: task difficulty, learning progression, and test-time success.

What I find particularly beautiful is how these factors emerge naturally from the mathematical derivation. A good teacher should not simply present challenging tasks to a student. Rather, the teacher should present tasks that the student can learn from and that prepare them to solve previously unseen tasks.

This reflects a fundamental goal of education: not memorization, but the ability to apply what we have learned to new problems.

### How does this translate to human learning?

These ideas are quite intuitive, but it is fascinating to see them formalized mathematically. We don't want our students to simply memorize information to get good grades. Learning involves changes in the brain's neural connections as we acquire new knowledge and skills. Similarly, if a task is too difficult, you should not beat yourself up for struggling to learn it. You might simply need to take a more introductory course.

Evaluating human learning progression is not as straightforward. Perhaps this is part of the intention behind quizzes and midterms. It would be interesting to explore how learning progression can be estimated in black-box AI student models without access to their gradients. Such a setting would more closely resemble human education, where teachers cannot directly observe changes in their students' internal parameters. Perhaps we could eventually use these findings to improve the way we design curricula for human education.
